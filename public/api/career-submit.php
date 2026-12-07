<?php
require_once __DIR__ . '/mail-helper.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit();
}

try {
    $requiredFields = ['fullName', 'email', 'phone', 'position'];
    foreach ($requiredFields as $field) {
        if (empty($_POST[$field])) {
            throw new Exception("Field '$field' is required");
        }
    }

    $fullName = trim((string) $_POST['fullName']);
    $email = filter_var(trim((string) $_POST['email']), FILTER_VALIDATE_EMAIL);
    $phone = trim((string) $_POST['phone']);
    $position = trim((string) $_POST['position']);
    $experience = isset($_POST['experience']) ? trim((string) $_POST['experience']) : '';
    $coverLetter = isset($_POST['coverLetter']) ? trim((string) $_POST['coverLetter']) : '';

    if (!$email) {
        throw new Exception('Invalid email address');
    }

    if (!isset($_FILES['resume']) || $_FILES['resume']['error'] === UPLOAD_ERR_NO_FILE) {
        throw new Exception('Resume file is required.');
    }

    $file = $_FILES['resume'];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        $uploadErrors = [
            UPLOAD_ERR_INI_SIZE => 'Uploaded file exceeds the server size limit.',
            UPLOAD_ERR_FORM_SIZE => 'Uploaded file exceeds the form size limit.',
            UPLOAD_ERR_PARTIAL => 'File was only partially uploaded. Please try again.',
            UPLOAD_ERR_NO_TMP_DIR => 'Server temporary upload folder is missing.',
            UPLOAD_ERR_CANT_WRITE => 'Failed to write uploaded file on server.',
            UPLOAD_ERR_EXTENSION => 'File upload stopped by a server extension.',
        ];
        throw new Exception($uploadErrors[$file['error']] ?? 'Resume upload failed. Please try again.');
    }

    $allowedExtensions = ['pdf', 'doc', 'docx'];
    $allowedTypes = [
        'application/pdf',
        'application/x-pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/octet-stream',
    ];
    $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($extension, $allowedExtensions, true)) {
        throw new Exception('Invalid file type. Only PDF and Word documents are allowed.');
    }

    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = $finfo ? finfo_file($finfo, $file['tmp_name']) : '';
        if ($finfo) {
            finfo_close($finfo);
        }
        if ($mimeType !== '' && !in_array($mimeType, $allowedTypes, true)) {
            throw new Exception('Invalid file type. Only PDF and Word documents are allowed.');
        }
    }

    if ($file['size'] > 5 * 1024 * 1024) {
        throw new Exception('File size exceeds 5MB limit');
    }

    $uniqueName = uniqid('resume_', true) . '.' . $extension;
    $uploadDir = __DIR__ . '/../uploads/resumes/';

    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
        throw new Exception('Could not prepare resume upload directory.');
    }

    $fullResumePath = $uploadDir . $uniqueName;
    if (!move_uploaded_file($file['tmp_name'], $fullResumePath)) {
        throw new Exception('Failed to upload file');
    }

    $originalFileName = basename($file['name']);

    if (!ppd_load_phpmailer()) {
        error_log('Career application email not sent: PHPMailer files were not found.');
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Email service is temporarily unavailable. Please try again later.']);
        exit();
    }

    $escape = static fn(string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $safePosition = $escape($position);
    $safeName = $escape($fullName);
    $safeEmail = $escape($email);
    $safePhone = $escape($phone);
    $safeExperience = $experience === '' ? 'Not provided' : $escape($experience);
    $safeCoverLetter = $coverLetter === '' ? 'Not provided' : nl2br($escape($coverLetter));

    ppd_send_mail([
        'to' => 'hr@proplusdata.co',
        'fromName' => 'ProPlus Data Careers',
        'replyToEmail' => $email,
        'replyToName' => $fullName,
        'subject' => 'New Career Application: ' . $position,
        'htmlBody' => '<!doctype html><html><body>'
            . '<h2>Career Application Details</h2>'
            . "<p><strong>Position:</strong> {$safePosition}</p>"
            . "<p><strong>Full Name:</strong> {$safeName}</p>"
            . "<p><strong>Email:</strong> {$safeEmail}</p>"
            . "<p><strong>Phone:</strong> {$safePhone}</p>"
            . "<p><strong>Experience:</strong> {$safeExperience}</p>"
            . '<p><strong>Cover Letter:</strong></p>'
            . "<p>{$safeCoverLetter}</p>"
            . '</body></html>',
        'altBody' => "New Career Application: {$position}\n"
            . "Full Name: {$fullName}\n"
            . "Email: {$email}\n"
            . "Phone: {$phone}\n"
            . 'Experience: ' . ($experience === '' ? 'Not provided' : $experience) . "\n"
            . "Cover Letter:\n" . ($coverLetter === '' ? 'Not provided' : $coverLetter),
        'attachments' => [
            ['path' => $fullResumePath, 'name' => $originalFileName],
        ],
        'logPrefix' => 'Career application',
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Application submitted successfully',
    ]);
} catch (Throwable $e) {
    error_log('Career application error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage(),
    ]);
}
