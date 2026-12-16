<?php
declare(strict_types=1);
define('TMG_FEEDBACK', true);
require __DIR__ . '/feedback-store.php';
header('Content-Type: text/html; charset=utf-8');
date_default_timezone_set('Asia/Shanghai');
const COOKIE_NAME = '__Host-tmg-inbox';
const BATCH = 25;

function h(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
function stopRequest(int $code): void {
    http_response_code($code);
    echo $code === 503 ? '收件箱暂时不可用，请检查网站目录外的存储权限。' : '请求未完成，请返回收件箱重试。';
    exit;
}
function field(array $fields, string $key): string {
    return is_string($fields[$key] ?? null) ? trim($fields[$key]) : '';
}
function options(array $choices, string $active): void {
    foreach ($choices as $value=>$label) {
        echo '<option value="' . h($value) . '"' . ($active === $value ? ' selected' : '') . '>' . h($label) . '</option>';
    }
}
function signValue(string $value, string $key): string {
    return hash_hmac('sha256', $value, $key);
}
function redirectInbox(): void {
    header('Location: /feedback-inbox.php', true, 303);
    exit;
}
function setAccess(string $value, int $expires): void {
    setcookie(COOKIE_NAME, $value, [
        'expires'=>$expires, 'path'=>'/', 'secure'=>true, 'httponly'=>true, 'samesite'=>'Strict'
    ]);
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET' && $method !== 'POST' && $method !== 'HEAD') stopRequest(405);
if ($method === 'POST' && !originAllowed()) stopRequest(403);
$notice = '';
try {
    $key = inboxKey();
    $games = catalog();
    $cookie = field($_COOKIE, COOKIE_NAME);
    $auth = preg_match('/^([0-9]{10}\.[a-f0-9]{32})\.([a-f0-9]{64})$/D', $cookie, $parts)
        && (int)substr($parts[1], 0, 10) > time()
        && hash_equals(signValue('access:' . $parts[1], $key), $parts[2]);
    $csrf = signValue('form:' . $cookie, $key);

    if ($method === 'POST' && isset($_POST['key'])) {
        if (hash_equals($key, field($_POST, 'key'))) {
            $expiry = time() + 8 * 3600;
            $value = $expiry . '.' . bin2hex(random_bytes(16));
            setAccess($value . '.' . signValue('access:' . $value, $key), $expiry);
            redirectInbox();
        }
        if (!transaction(fn() => permit($key, 'login', 8))) stopRequest(429);
        http_response_code(403);
        $notice = '访问密钥不正确，请重试。';
    } elseif ($method === 'POST') {
        if (!$auth || !hash_equals($csrf, field($_POST, 'csrf'))) stopRequest(403);
        $action = field($_POST, 'action');
        if ($action === 'logout') {
            setAccess('', time() - 3600);
            redirectInbox();
        }
        $status = field($_POST, 'status');
        if ($action !== 'status' || !isset(STATES[$status])) stopRequest(400);
        $file = ticketPath(field($_POST, 'reference'));
        transaction(function () use ($file, $status) {
            if (!is_file($file)) throw new InvalidArgumentException();
            $ticket = readJson($file);
            $ticket['status'] = $status;
            $ticket['updated'] = time();
            writeJson($file, $ticket);
        });
        redirectInbox();
    }

    if ($auth) {
        $filter = ['game'=>field($_GET, 'game'), 'category'=>field($_GET, 'category'), 'status'=>field($_GET, 'status')];
        $tickets = [];
        $newCount = 0;
        $paths = glob(dataDir() . '/TM-*.json', GLOB_NOSORT);
        if ($paths === false) throw new RuntimeException('Inbox unavailable');
        foreach ($paths as $path) {
            $row = readJson($path);
            $games[$row['game']] = $row['title'];
            if ($row['status'] === 'new') ++$newCount;
            foreach ($filter as $name=>$choice) {
                if ($choice !== '' && $row[$name] !== $choice) continue 2;
            }
            $tickets[$row['reference']] = $row['created'];
        }
        arsort($tickets, SORT_NUMERIC);
        $pages = max(1, (int)ceil(count($tickets) / BATCH));
        $page = max(1, min($pages, (int)field($_GET, 'page')));
        $rows = [];
        foreach (array_slice($tickets, ($page-1)*BATCH, BATCH, true) as $ref=>$created) {
            $rows[] = readJson(ticketPath($ref));
        }
    }
} catch (InvalidArgumentException $e) {
    stopRequest(400);
} catch (Throwable $e) {
    stopRequest(503);
}
?>
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>玩家反馈 · TheMyGames</title><link rel="stylesheet" href="/feedback-inbox.css">
</head>
<body>
<main>
  <header><a href="/">TheMyGames</a>
  <?php if ($auth): ?>
    <form method="post"><input type="hidden" name="csrf" value="<?= h($csrf) ?>">
      <button name="action" value="logout" class="light">退出</button></form>
  <?php endif; ?></header>
  <?php if (!$auth): ?>
    <section id="inbox-access">
      <h1>玩家反馈</h1>
      <p>仅限网站管理员查看</p>
      <form method="post" action="/feedback-inbox.php">
        <label for="key">访问密钥</label>
        <input id="key" type="password" name="key" autocomplete="current-password" required maxlength="128">
        <?php if ($notice !== ''): ?><p role="alert"><?= h($notice) ?></p><?php endif; ?>
        <button>打开收件箱</button>
      </form>
      <details><summary>在哪里找到密钥？</summary>
      <p>用 Hostinger 文件管理器打开与 <code>public_html</code> 同级的 <code>themygames-private</code> 文件夹，复制 <code>inbox-key.txt</code> 中的密钥。请勿公开或发送给玩家。</p></details>
    </section>
  <?php else: ?>
    <h1>玩家反馈 <small><?= $newCount ?> 条待查看</small></h1>
    <form class="filters" method="get">
      <select name="game" aria-label="游戏"><?php options([''=>'全部游戏和网站']+$games, $filter['game']); ?></select>
      <select name="category" aria-label="类型"><?php options([''=>'全部类型']+CATEGORIES, $filter['category']); ?></select>
      <select name="status" aria-label="状态"><?php options([''=>'全部状态']+STATES, $filter['status']); ?></select>
      <button>筛选</button><a href="/feedback-inbox.php">重置</a>
    </form>
    <p>共 <?= count($tickets) ?> 条反馈 · 北京时间</p>
    <?php if (!$rows): ?><section>这里暂时没有反馈。</section><?php endif; ?>
    <?php foreach ($rows as $row): ?>
      <article>
        <div class="meta"><strong><?= h($row['title']) ?></strong><b><?= h(CATEGORIES[$row['category']]) ?></b>
          <time><?= date('Y-m-d H:i', $row['created']) ?></time></div>
        <div class="message" dir="auto"><?= h($row['message']) ?></div>
        <form method="post" class="edit">
          <code><?= h($row['reference']) ?></code>
          <input type="hidden" name="csrf" value="<?= h($csrf) ?>">
          <input type="hidden" name="reference" value="<?= h($row['reference']) ?>">
          <select name="status" aria-label="更新状态"><?php options(STATES, $row['status']); ?></select>
          <button name="action" value="status" class="light">保存</button>
        </form>
      </article>
    <?php endforeach; ?>
    <?php if ($pages > 1): ?><nav>
      <?php if ($page > 1): ?><a href="?<?= h(http_build_query($filter+['page'=>$page-1])) ?>">上一页</a><?php endif; ?>
      <?= $page ?> / <?= $pages ?>
      <?php if ($page < $pages): ?><a href="?<?= h(http_build_query($filter+['page'=>$page+1])) ?>">下一页</a><?php endif; ?>
    </nav><?php endif; ?>
  <?php endif; ?>
</main>
</body>
</html>
