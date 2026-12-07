<?php
use PHPMailer\PHPMailer\PHPMailer;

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
    // Validate required fields
    $required_fields = ['fullName', 'email', 'phone', 'position'];
    foreach ($required_fields as $field) {
        if (empty($_POST[$field])) {
            throw new Exception("Field '$field' is required");
        }
    }

    // Sanitize inputs
    $fullName = trim((string) $_POST['fullName']);
    $email = filter_var(trim((string) $_POST['email']), FILTER_VALIDATE_EMAIL);
    $phone = trim((string) $_POST['phone']);
    $position = trim((string) $_POST['position']);
    $experience = isset($_POST['experience']) ? trim((string) $_POST['experience']) : '';
    $coverLetter = isset($_POST['coverLetter']) ? trim((string) $_POST['coverLetter']) : '';

    if (!$email) {
        throw new Exception('Invalid email address');
    }

    // Handle file upload
    $fullResumePath = '';
    $originalFileName = '';
    if (isset($_FILES['resume']) && $_FILES['resume']['error'] === UPLOAD_ERR_OK) {
        $file = $_FILES['resume'];

        $allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);

        if (!in_array($mimeType, $allowedTypes, true)) {
            throw new Exception('Invalid file type. Only PDF and Word documents are allowed.');
        }

        if ($file['size'] > 5 * 1024 * 1024) {
            throw new Exception('File size exceeds 5MB limit');
        }

        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $uniqueName = uniqid('resume_', true) . ($extension !== '' ? '.' . $extension : '');
        $uploadDir = __DIR__ . '/../uploads/resumes/';

        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $targetPath = $uploadDir . $uniqueName;
        if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
            throw new Exception('Failed to upload file');
        }

        $fullResumePath = $targetPath;
        $originalFileName = basename($file['name']);
    }

    // Locate PHPMailer
    $phpmailerFiles = ['Exception.php', 'PHPMailer.php', 'SMTP.php'];
    $phpmailerCandidates = [
        dirname(__DIR__, 2) . '/PHPMailer',
        dirname(__DIR__) . '/PHPMailer',
        __DIR__ . '/PHPMailer',
    ];
    $phpmailerDirectory = null;

    foreach ($phpmailerCandidates as $candidate) {
        $allFilesExist = true;
        foreach ($phpmailerFiles as $file) {
            if (!is_file($candidate . '/' . $file)) {
                $allFilesExist = false;
                break;
            }
        }
        if ($allFilesExist) {
            $phpmailerDirectory = $candidate;
            break;
        }
    }

    if ($phpmailerDirectory === null) {
        error_log('Career application email not sent: PHPMailer files were not found.');
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Email service is temporarily unavailable. Please try again later.']);
        exit();
    }

    require_once $phpmailerDirectory . '/Exception.php';
    require_once $phpmailerDirectory . '/PHPMailer.php';
    require_once $phpmailerDirectory . '/SMTP.php';

    $escape = static fn(string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $safePosition = $escape($position);
    $safeName = $escape($fullName);
    $safeEmail = $escape($email);
    $safePhone = $escape($phone);
    $safeExperience = $experience === '' ? 'Not provided' : $escape($experience);
    $safeCoverLetter = $coverLetter === '' ? 'Not provided' : nl2br($escape($coverLetter));

    $subject = 'New Career Application: ' . $position;
    $body = '<!doctype html><html><body>'
        . '<h2>Career Application Details</h2>'
        . "<p><strong>Position:</strong> {$safePosition}</p>"
        . "<p><strong>Full Name:</strong> {$safeName}</p>"
        . "<p><strong>Email:</strong> {$safeEmail}</p>"
        . "<p><strong>Phone:</strong> {$safePhone}</p>"
        . "<p><strong>Experience:</strong> {$safeExperience}</p>"
        . '<p><strong>Cover Letter:</strong></p>'
        . "<p>{$safeCoverLetter}</p>"
        . '</body></html>';

    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = "smtpout.secureserver.net";
    $mail->SMTPAuth = true;
    $mail->Username = "info@proplusdata.co";
    $mail->Password = "Info@2024";
    $mail->Port = 465;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    $mail->CharSet = 'UTF-8';
    $mail->setFrom("info@proplusdata.co", "ProPlus Data Careers");
    $mail->addAddress('hr@proplusdata.co');
    $mail->addReplyTo($email, $fullName);
    $mail->isHTML(true);
    $mail->Subject = $subject;
    $mail->Body = $body;
    $mail->AltBody = "New Career Application: {$position}\n"
        . "Full Name: {$fullName}\n"
        . "Email: {$email}\n"
        . "Phone: {$phone}\n"
        . "Experience: " . ($experience === '' ? 'Not provided' : $experience) . "\n"
        . "Cover Letter:\n" . ($coverLetter === '' ? 'Not provided' : $coverLetter);

    if ($fullResumePath !== '' && is_file($fullResumePath)) {
        $mail->addAttachment($fullResumePath, $originalFileName);
    }

    $mail->send();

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
