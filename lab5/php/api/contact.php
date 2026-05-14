<?php
declare(strict_types=1);

require_once dirname(__DIR__) . DIRECTORY_SEPARATOR . 'include' . DIRECTORY_SEPARATOR . 'json_helpers.php';

$root = dirname(__DIR__, 2);
$dataDir = $root . DIRECTORY_SEPARATOR . 'data';
$logFile = $dataDir . DIRECTORY_SEPARATOR . 'contact_submissions.txt';

function valid_email(string $email): bool
{
    return (bool) preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email);
}

/** @return string[] */
function validate_contact(string $nume, string $email, string $subiect, string $mesaj): array
{
    $errs = [];
    if (trim($nume) === '') {
        $errs[] = 'Lipsește numele.';
    }
    if (trim($email) === '') {
        $errs[] = 'Lipsește email-ul.';
    } elseif (!valid_email(trim($email))) {
        $errs[] = 'Email invalid.';
    }
    if (trim($subiect) === '') {
        $errs[] = 'Lipsește subiectul.';
    }
    if (strlen(trim($mesaj)) < 10) {
        $errs[] = 'Mesajul trebuie să aibă cel puțin 10 caractere.';
    }
    return $errs;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, ['ok' => false, 'errors' => ['Metodă nepermisă. Folosiți POST.']]);
    exit;
}

$nume = trim((string) ($_POST['nume'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));
$subiect = trim((string) ($_POST['subiect'] ?? ''));
$mesaj = (string) ($_POST['mesaj'] ?? '');

$errs = validate_contact($nume, $email, $subiect, $mesaj);
if ($errs !== []) {
    json_response(400, ['ok' => false, 'errors' => $errs]);
    exit;
}

if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}

$ts = date('Y-m-d H:i:s');
$line = sprintf(
    "[%s] nume=%s | email=%s | subiect=%s | mesaj_len=%d\n",
    $ts,
    var_export($nume, true),
    var_export($email, true),
    var_export($subiect, true),
    strlen($mesaj)
);
file_put_contents($logFile, $line, FILE_APPEND | LOCK_EX);

json_response(200, [
    'ok' => true,
    'message' => 'Am înregistrat mesajul. Vă vom răspunde în cel mult 30 de minute în timpul programului.',
    'nume' => $nume,
    'subiect' => $subiect,
]);
