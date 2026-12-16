<?php
declare(strict_types=1);
if (!defined('TMG_FEEDBACK')) {
    http_response_code(404);
    exit;
}
ini_set('display_errors', '0');
umask(0077);
header('Cache-Control: private, no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'none'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");

const CATEGORIES = ['bug'=>'游戏问题', 'improvement'=>'改进建议', 'idea'=>'新游戏创意', 'other'=>'其他'];
const STATES = ['new'=>'待查看', 'planned'=>'已计划', 'resolved'=>'已解决', 'closed'=>'已关闭'];

function originAllowed(): bool {
    return in_array($_SERVER['HTTP_ORIGIN'] ?? '', ['https://themygames.com', 'https://www.themygames.com'], true);
}

function readJson(string $path): array {
    $data = file_get_contents($path);
    if ($data === false) throw new RuntimeException('Could not read file');
    return json_decode($data, true, 16, JSON_THROW_ON_ERROR);
}

function catalog(): array {
    return ['site'=>'TheMyGames'] + readJson(__DIR__ . '/feedback-games.json');
}

// Never expose feedback or credentials in public_html, the Git checkout or a build artifact.
function dataDir(): string {
    static $path;
    if ($path !== null) return $path;
    $root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
    if (!$root || dirname($root) === $root) throw new RuntimeException('No document root');
    $dir = dirname($root) . '/themygames-private';
    if (!is_dir($dir) && !@mkdir($dir, 0700) && !is_dir($dir)) throw new RuntimeException('No private storage');
    if (realpath($dir) !== $dir || $root === $dir || !is_writable($dir)) throw new RuntimeException('Invalid storage');
    return $path = $dir;
}

function atomicWrite(string $file, string $data): void {
    $tmp = $file . '.' . bin2hex(random_bytes(10)) . '.tmp';
    try {
        if (file_put_contents($tmp, $data, LOCK_EX) !== strlen($data) || !rename($tmp, $file)) {
            throw new RuntimeException('Could not save');
        }
    } finally {
        if (is_file($tmp)) @unlink($tmp);
    }
}

function writeJson(string $file, array $data): void {
    atomicWrite($file, json_encode($data, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE));
}

// Lock only on initialization, submit and status changes. Readers see complete files.
function transaction(callable $fn) {
    $handle = fopen(dataDir() . '/store.lock', 'c');
    if (!$handle || !flock($handle, LOCK_EX)) throw new RuntimeException('No lock');
    try { return $fn(); }
    finally { fclose($handle); }
}

function inboxKey(): string {
    $file = dataDir() . '/inbox-key.txt';
    if (!is_file($file)) {
        transaction(function () use ($file) {
            if (!is_file($file)) atomicWrite($file, bin2hex(random_bytes(24)) . "\n");
        });
    }
    $key = trim((string)file_get_contents($file));
    if (strlen($key) < 32) throw new RuntimeException('Invalid key');
    return $key;
}

// Keep short-lived keyed rate counters separate from tickets. No IPs in the inbox.
function permit(string $key, string $bucket, int $limit): bool {
    $file = dataDir() . '/limit-' . $bucket . '.json';
    $now = time();
    $events = is_file($file) ? readJson($file) : [];
    $events = array_values(array_filter($events, fn($e) => $e[0] > $now - 600));
    $tag = hash_hmac('sha256', $bucket . ':' . ($_SERVER['REMOTE_ADDR'] ?? ''), $key);
    $count = 0;
    foreach ($events as $e) if ($e[1] === $tag) ++$count;
    if ($count >= $limit || count($events) >= 300) return false;
    $events[] = [$now, $tag];
    writeJson($file, $events);
    return true;
}

function ticketPath(string $ref): string {
    if (!preg_match('/^TM-[0-9A-F]{16}$/D', $ref)) throw new InvalidArgumentException();
    return dataDir() . '/' . $ref . '.json';
}
