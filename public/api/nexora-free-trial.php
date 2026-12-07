<?php
require_once __DIR__ . '/mail-helper.php';

header('Content-Type: application/json; charset=UTF-8');

function respond($status, $payload) {
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['success' => false, 'message' => 'Method not allowed']);
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) {
    respond(400, ['success' => false, 'message' => 'Invalid form data']);
}

$email = filter_var(trim($input['email'] ?? ''), FILTER_VALIDATE_EMAIL);
$fullName = trim($input['fullName'] ?? '');
$jobTitle = trim($input['jobTitle'] ?? '');
$phone = trim($input['phone'] ?? '');

if (!$email || $fullName === '' || $jobTitle === '') {
    respond(400, ['success' => false, 'message' => 'Please provide a valid work email, full name, and job title.']);
}

if (strlen($fullName) > 200 || strlen($jobTitle) > 200 || strlen($phone) > 40) {
    respond(400, ['success' => false, 'message' => 'One or more fields are too long.']);
}

if (!ppd_load_phpmailer()) {
    error_log('Free trial email not sent: PHPMailer files were not found in the expected deployment locations.');
    respond(500, ['success' => false, 'message' => 'Email service is temporarily unavailable. Please try again later.']);
}

$escape = function ($value) {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};
$safeName = $escape($fullName);
$safeEmail = $escape($email);
$safePhone = $phone === '' ? 'Not provided' : $escape($phone);
$safeJobTitle = $escape($jobTitle);
$subject = 'ProPlus Data free trial request';
$message = "<!doctype html><html><body>"
    . "<h2>New ProPlus Data free trial request</h2>"
    . "<p><strong>Work email:</strong> {$safeEmail}</p>"
    . "<p><strong>Full name:</strong> {$safeName}</p>"
    . "<p><strong>Phone:</strong> {$safePhone}</p>"
    . "<p><strong>Job title:</strong> {$safeJobTitle}</p>"
    . "<p>Submitted from the ProPlus Data homepage.</p>"
    . "</body></html>";

try {
    ppd_send_mail([
        'to' => 'info@proplusdata.co',
        'fromName' => 'ProPlus Data',
        'replyToEmail' => $email,
        'replyToName' => $fullName,
        'subject' => $subject,
        'htmlBody' => $message,
        'altBody' => "New ProPlus Data free trial request\n"
            . "Work email: {$email}\n"
            . "Full name: {$fullName}\n"
            . "Phone: " . ($phone === '' ? 'Not provided' : $phone) . "\n"
            . "Job title: {$jobTitle}",
        'logPrefix' => 'Free trial',
    ]);

    respond(200, ['success' => true, 'message' => 'Form submitted successfully']);
} catch (Throwable $error) {
    error_log('Free trial mail send failed: ' . $error->getMessage());
    respond(500, ['success' => false, 'message' => 'Email delivery failed. Please try again later.']);
}
