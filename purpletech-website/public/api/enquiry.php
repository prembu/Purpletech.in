<?php
// Receives the "Book a demo" form: checks it, saves it to a spreadsheet file and emails it.
declare(strict_types=1);
ini_set('display_errors', '0');
require __DIR__ . '/mailer.php';

$config = require __DIR__ . '/config.php';
$override = dirname(__DIR__, 2) . '/purpletech-config.php';
if (is_file($override)) {
    $config = array_merge($config, require $override);
}

function answer(int $status, array $data): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    exit(json_encode($data));
}

/** Creates the folder for saved enquiries. Null when the server does not allow it. */
function enquiry_folder(string $folder): ?string
{
    if (!is_dir($folder) && !@mkdir($folder, 0700, true)) {
        return null;
    }
    if (!is_file("$folder/.htaccess")) {
        @file_put_contents("$folder/.htaccess", "Require all denied\n");
    }
    return is_writable($folder) ? $folder : null;
}

/** True when this visitor may send another enquiry. Only a hash of the address is kept, for one hour. */
function within_limit(string $folder, int $perHour): bool
{
    $file = fopen("$folder/recent.json", 'c+');
    if (!$file) {
        return true;
    }
    flock($file, LOCK_EX);
    $recent = json_decode(stream_get_contents($file) ?: '[]', true) ?: [];
    $since = time() - 3600;
    $recent = array_filter(array_map(fn ($times) => array_values(array_filter($times, fn ($t) => $t > $since)), $recent));
    $visitor = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $folder);
    $allowed = count($recent[$visitor] ?? []) < $perHour;
    if ($allowed) {
        $recent[$visitor][] = time();
    }
    ftruncate($file, 0);
    rewind($file);
    fwrite($file, json_encode($recent));
    fclose($file);
    return $allowed;
}

function save(string $folder, array $row): bool
{
    $file = fopen("$folder/enquiries.csv", 'a');
    if (!$file) {
        return false;
    }
    flock($file, LOCK_EX);
    if (fstat($file)['size'] === 0) {
        fwrite($file, "\xEF\xBB\xBF"); // tells Excel the text is UTF-8
        fputcsv($file, array_keys($row), ',', '"', '');
    }
    // A leading = + - or @ would run as a formula in Excel. Phone numbers hold only digits and + ( ) - by now.
    $safe = array_map(fn ($v) => preg_match('/^[=+\-@\t\r]/', $v) && $v !== $row['Phone'] ? "'" . $v : $v, $row);
    $saved = fputcsv($file, $safe, ',', '"', '') !== false;
    fclose($file);
    return $saved;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    answer(405, ['ok' => false]);
}
// Browsers say here when another website sent the form.
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    answer(403, ['ok' => false]);
}

$input = json_decode(file_get_contents('php://input', false, null, 0, 40000), true);
if (!is_array($input)) {
    answer(400, ['ok' => false]);
}
$limits = ['name' => 120, 'organization' => 160, 'email' => 160, 'phone' => 40, 'about' => 160, 'message' => 5000];
$form = [];
foreach ($limits as $key => $limit) {
    $value = is_string($input[$key] ?? null) ? mb_scrub($input[$key], 'UTF-8') : '';
    $value = preg_replace($key === 'message' ? '/[^\P{C}\n]+/u' : '/\p{C}+/u', ' ', str_replace("\r\n", "\n", $value));
    $form[$key] = mb_substr(trim($value), 0, $limit);
}
// People never see this field. Programs that fill in every field do.
if (!empty($input['website'])) {
    answer(200, ['ok' => true]);
}

$errors = [];
if ($form['name'] === '') {
    $errors['name'] = 'Enter your name.';
}
if ($form['email'] === '' && $form['phone'] === '') {
    $errors['email'] = 'Enter an email address or a phone number, so we can answer you.';
}
if ($form['email'] !== '' && !filter_var($form['email'], FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Check the email address. It should look like name@example.com.';
}
if ($form['phone'] !== '' && (!preg_match('/^[0-9+()\-. ]+$/', $form['phone']) || preg_match_all('/[0-9]/', $form['phone']) < 7)) {
    $errors['phone'] = 'Check the phone number. Use digits, with the country code if you are outside India.';
}
if ($errors) {
    answer(422, ['ok' => false, 'errors' => $errors]);
}

$folder = enquiry_folder($config['folder']);
if ($folder && !within_limit($folder, $config['per_hour'])) {
    answer(429, ['ok' => false]);
}

$row = [
    'Received' => (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('Y-m-d H:i'),
    'Name' => $form['name'],
    'Organization' => $form['organization'],
    'Email' => $form['email'],
    'Phone' => $form['phone'],
    'Interested in' => $form['about'],
    'Message' => $form['message'],
];
$saved = $folder && save($folder, $row);

$body = '';
foreach ($row as $label => $value) {
    $body .= $value === '' ? '' : "$label: " . ($label === 'Message' ? "\n" : '') . "$value\n";
}
$subject = 'Demo request' . ($form['about'] ? ": {$form['about']}" : '') . " from {$form['name']}";
$sent = send_mail($config, $subject, $body, $form['email']);
if (!$sent) {
    error_log('PurpleTech enquiry: email not sent, ' . ($saved ? 'saved to the file' : 'not saved'));
}
answer($saved || $sent ? 200 : 500, ['ok' => $saved || $sent]);
