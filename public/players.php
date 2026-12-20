<?php
declare(strict_types=1);
define('TMG_FEEDBACK', true);
require __DIR__ . '/feedback-store.php';
header('Content-Type: application/json; charset=utf-8');

function respond(int $code, array $counts = []): void {
    http_response_code($code);
    if ($code === 429) header('Retry-After: 600');
    echo json_encode($counts ? ['counts'=>(object)$counts] : ['ok'=>false]);
    exit;
}

// Each complete record is 32 hex characters plus LF. The file length is
// the count, so reads need no scan and there is no second tally to get out of sync.
const RECORD_SIZE = 33;
function playerFile(int $id): string {
    return dataDir() . '/players-' . $id . '.log';
}
function countPlayers(int $id): int {
    $file = playerFile($id);
    if (!is_file($file)) return 0;
    $size = filesize($file);
    if ($size === false) throw new RuntimeException();
    return intdiv($size, RECORD_SIZE);
}

function registerPlayer(int $id, string $token): int {
    $record = substr(hash('sha256', $id . ':' . $token), 0, 32) . "\n";
    $file = playerFile($id);
    $count = countPlayers($id);
    $stream = fopen($file, 'c+b');
    if (!$stream) throw new RuntimeException();
    try {
        // A retry, including a concurrent request from another tab, is idempotent.
        for ($i = 0; $i < $count; $i += 1024) {
            $bytes = min(1024, $count - $i) * RECORD_SIZE;
            $data = stream_get_contents($stream, $bytes);
            if ($data === false || strlen($data) !== $bytes) throw new RuntimeException();
            if (str_contains($data, $record)) return $count;
        }
        $keyFile = dataDir() . '/player-rate.key';
        if (!is_file($keyFile)) atomicWrite($keyFile, random_bytes(32));
        $key = file_get_contents($keyFile);
        if (!$key) throw new RuntimeException();
        if (!permit($key, 'play-' . $id, 60)) return -1;

        // Overwrite any incomplete tail left by a failed write.
        if (fseek($stream, $count * RECORD_SIZE) !== 0
            || fwrite($stream, $record) !== RECORD_SIZE || !fflush($stream)) throw new RuntimeException();
        return $count + 1;
    } finally {
        fclose($stream);
    }
}

try {
    $ids = readJson(__DIR__ . '/player-games.json');
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method === 'GET') {
        $counts = [];
        foreach ($ids as $id) $counts[$id] = countPlayers($id);
        respond(200, $counts);
    }
    if ($method !== 'POST') {
        header('Allow: GET, POST');
        respond(405);
    }
    if (!originAllowed()) respond(403);
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') respond(415);
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 256) respond(413);
    $raw = file_get_contents('php://input', false, null, 0, 257);
    if (!$raw || strlen($raw) > 256) respond(400);
    $body = json_decode($raw, true, 4);
    $id = $body['id'] ?? null;
    $token = $body['token'] ?? null;
    if (!in_array($id, $ids, true) || !is_string($token) || !preg_match('/^[0-9a-f]{32}$/D', $token)) respond(400);
    $count = transaction(fn()=>registerPlayer($id, $token));
    if ($count < 0) respond(429);
    respond(200, [$id=>$count]);
} catch (Throwable $e) {
    respond(503);
}
