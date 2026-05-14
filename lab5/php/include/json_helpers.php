<?php
declare(strict_types=1);

function json_response(int $status, array $payload): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
}

function read_cars_catalog(string $rootDir): array
{
    $path = $rootDir . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'cars.json';
    if (!is_readable($path)) {
        return [];
    }
    $raw = file_get_contents($path);
    if ($raw === false) {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/** @return array<int, array<string, mixed>> */
function cars_by_id(array $cars): array
{
    $map = [];
    foreach ($cars as $c) {
        if (!is_array($c) || !isset($c['id'])) {
            continue;
        }
        $id = (int) $c['id'];
        $map[$id] = $c;
    }
    return $map;
}
