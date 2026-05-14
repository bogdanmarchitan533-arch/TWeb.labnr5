<?php
declare(strict_types=1);

require_once dirname(__DIR__) . DIRECTORY_SEPARATOR . 'include' . DIRECTORY_SEPARATOR . 'json_helpers.php';

$root = dirname(__DIR__, 2);
$catalogPath = $root . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'cars.json';

try {
    if (!is_readable($catalogPath)) {
        json_response(500, [
            'ok' => false,
            'errors' => [
                'Fișierul data/cars.json nu a fost găsit sau nu poate fi citit. Pornește serverul din folderul lab5.',
            ],
        ]);
        exit;
    }
    $cars = read_cars_catalog($root);
    json_response(200, ['ok' => true, 'cars' => $cars]);
} catch (Throwable $e) {
    json_response(500, ['ok' => false, 'errors' => ['Nu s-a putut încărca catalogul.']]);
}
