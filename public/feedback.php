<?php
declare(strict_types=1);
define('TMG_FEEDBACK', true);
require __DIR__ . '/feedback-store.php';
header('Content-Type: application/json; charset=utf-8');

function reply(int $status, string $reference = ''): void {
    http_response_code($status);
    if ($status === 429) header('Retry-After: 600');
    echo json_encode($reference ? ['ok'=>true, 'reference'=>$reference] : ['ok'=>false]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    reply(405);
}
if (!originAllowed()) reply(403);
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') reply(415);
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) reply(413);
$raw = file_get_contents('php://input', false, null, 0, 16385);
if (!$raw || strlen($raw) > 16384) reply(400);
$body = json_decode($raw, true, 8);
foreach (['category','game','message','website','id'] as $field) {
    if (!is_string($body[$field] ?? null)) reply(400);
}
$message = preg_replace('/^\s+|\s+$/u', '', $body['message']);
if ($body['website'] !== '' || !isset(CATEGORIES[$body['category']])
    || !preg_match('/^[a-f0-9]{32}$/D', $body['id'])
    || !preg_match('/^.{5,1500}$/suD', $message)
    || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $message)) reply(400);

try {
    $games = catalog();
    if (!isset($games[$body['game']])) reply(400);
    $key = inboxKey();
    $ref = 'TM-' . strtoupper(substr(hash('sha256', $body['id']), 0, 16));
    $path = ticketPath($ref);
    $status = transaction(function () use ($key, $path, $body, $games, $message, $ref) {
        if (is_file($path)) {
            $saved = readJson($path);
            return $saved['message'] === $message && $saved['category'] === $body['category']
                && $saved['game'] === $body['game'] ? 200 : 409;
        }
        if (!permit($key, 'submit', 5)) return 429;
        $existing = glob(dataDir() . '/TM-*.json', GLOB_NOSORT);
        if ($existing === false || count($existing) >= 10000) return 503;
        writeJson($path, [
            'reference'=>$ref, 'created'=>time(), 'status'=>'new',
            'category'=>$body['category'], 'game'=>$body['game'], 'title'=>$games[$body['game']],
            'message'=>$message
        ]);
        return 201;
    });
    reply($status, $status < 300 ? $ref : '');
} catch (Throwable $e) {
    reply(503);
}
