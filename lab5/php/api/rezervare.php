<?php
declare(strict_types=1);

require_once dirname(__DIR__) . DIRECTORY_SEPARATOR . 'include' . DIRECTORY_SEPARATOR . 'json_helpers.php';

$root = dirname(__DIR__, 2);
$dataDir = $root . DIRECTORY_SEPARATOR . 'data';
$logFile = $dataDir . DIRECTORY_SEPARATOR . 'rezervari_submissions.txt';

$LOC_LABEL = [
    'central' => 'Biroul Central — Str. Ștefan cel Mare 10, Chișinău',
    'aeroport' => 'Aeroport Chișinău',
    'gara' => 'Gara Feroviară',
    'livrare' => 'Livrare la adresă (+200 lei)',
];

$LOC_EXTRA = [
    'central' => 0,
    'aeroport' => 0,
    'gara' => 0,
    'livrare' => 200,
];

function valid_email(string $email): bool
{
    return (bool) preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email);
}

function rental_days_inclusive(string $start, string $end): int
{
    if ($start === '' || $end === '') {
        return 0;
    }
    $ds = DateTime::createFromFormat('Y-m-d', $start);
    $de = DateTime::createFromFormat('Y-m-d', $end);
    if ($ds === false || $de === false) {
        return -2;
    }
    $ds->setTime(0, 0);
    $de->setTime(0, 0);
    if ($de < $ds) {
        return -1;
    }
    return (int) $de->diff($ds)->days + 1;
}

/**
 * @param array<string, mixed> $post
 * @param array<int, array<string, mixed>> $carsById
 * @return array{0: string[], 1: array<string, mixed>}
 */
function validate_rezervare(array $post, array $carsById): array
{
    $msgs = [];
    $nume = trim((string) ($post['nume'] ?? ''));
    $prenume = trim((string) ($post['prenume'] ?? ''));
    $tel = trim((string) ($post['telefon'] ?? ''));
    $email = trim((string) ($post['email'] ?? ''));
    $masina = (string) ($post['masina'] ?? '');
    $dataStart = trim((string) ($post['data_start'] ?? ''));
    $dataEnd = trim((string) ($post['data_end'] ?? ''));
    $loc = trim((string) ($post['loc_ridicare'] ?? 'central')) ?: 'central';
    $obs = trim((string) ($post['observatii'] ?? ''));
    if ($obs === '') {
        $obs = '—';
    }

    if ($nume === '') {
        $msgs[] = 'Introduceți numele.';
    }
    if ($prenume === '') {
        $msgs[] = 'Introduceți prenumele.';
    }
    if ($tel === '') {
        $msgs[] = 'Introduceți telefonul.';
    } elseif (strlen(preg_replace('/\D/', '', $tel)) < 8) {
        $msgs[] = 'Telefonul pare incomplet.';
    }
    if ($email === '') {
        $msgs[] = 'Introduceți email-ul.';
    } elseif (!valid_email($email)) {
        $msgs[] = 'Email invalid.';
    }

    $carId = (int) $masina;
    if (!isset($carsById[$carId])) {
        $msgs[] = 'Selectați o mașină validă.';
    }

    if ($dataStart === '') {
        $msgs[] = 'Selectați data ridicării.';
    }
    if ($dataEnd === '') {
        $msgs[] = 'Selectați data returnării.';
    }

    $days = rental_days_inclusive($dataStart, $dataEnd);
    if ($days === -1) {
        $msgs[] = 'Data returnării trebuie să fie după sau egală cu data ridicării.';
    } elseif ($days === -2) {
        $msgs[] = 'Date invalide.';
    } elseif ($dataStart !== '' && $dataEnd !== '' && $days <= 0) {
        $msgs[] = 'Perioada de închiriere invalidă.';
    }

    $data = [
        'nume' => $nume,
        'prenume' => $prenume,
        'tel' => $tel,
        'email' => $email,
        'car_id' => $carId,
        'data_start' => $dataStart,
        'data_end' => $dataEnd,
        'loc' => $loc,
        'obs' => $obs,
    ];

    return [$msgs, $data];
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['ok' => false, 'errors' => ['Metodă nepermisă. Folosiți POST.']]);
    exit;
}

try {
    $catalog = read_cars_catalog($root);
    $carsById = cars_by_id($catalog);
} catch (Throwable $e) {
    json_response(500, ['ok' => false, 'errors' => ['Eroare la citirea catalogului.']]);
    exit;
}

[$msgs, $d] = validate_rezervare($_POST, $carsById);
if ($msgs !== []) {
    json_response(400, ['ok' => false, 'errors' => $msgs]);
    exit;
}

$carId = (int) $d['car_id'];
$car = $carsById[$carId];
$carName = (string) ($car['name'] ?? 'Mașină');
$price = (int) ($car['price'] ?? 0);
$days = rental_days_inclusive((string) $d['data_start'], (string) $d['data_end']);
$locKey = isset($LOC_EXTRA[$d['loc']]) ? (string) $d['loc'] : 'central';
$extra = $LOC_EXTRA[$locKey];
$locText = $LOC_LABEL[$locKey] ?? $locKey;
$total = $price * $days + $extra;

if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}

$ts = date('Y-m-d H:i:s');
$obsStr = (string) $d['obs'];
$obsSnippet = extension_loaded('mbstring')
    ? mb_substr($obsStr, 0, 200, 'UTF-8')
    : substr($obsStr, 0, 200);
$line = sprintf(
    "[%s] %s %s | %s | tel=%s | masina_id=%d (%s) | %s–%s | zile=%d | loc=%s | total_estimat=%d | obs=%s\n",
    $ts,
    $d['nume'],
    $d['prenume'],
    $d['email'],
    $d['tel'],
    $carId,
    $carName,
    $d['data_start'],
    $d['data_end'],
    $days,
    $locKey,
    $total,
    var_export($obsSnippet, true)
);
file_put_contents($logFile, $line, FILE_APPEND | LOCK_EX);

$ziLabel = $days === 1 ? 'zi' : 'zile';

json_response(200, [
    'ok' => true,
    'message' => 'Rezervare înregistrată. Un operator vă va contacta în cel mult 2 ore.',
    'summary' => [
        'nume' => $d['nume'],
        'prenume' => $d['prenume'],
        'carName' => $carName,
        'days' => $days,
        'daysLabel' => $ziLabel,
        'dataStart' => $d['data_start'],
        'dataEnd' => $d['data_end'],
        'total' => $total,
        'locLabel' => $locText,
        'observatii' => $d['obs'],
        'extraLivrare' => $extra,
    ],
]);
