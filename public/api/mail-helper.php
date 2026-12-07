<?php
use PHPMailer\PHPMailer\PHPMailer;

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(403);
    exit;
}

/**
 * Look up an environment variable across getenv(), $_SERVER, REDIRECT_*, and $_ENV
 * (GoDaddy cPanel Apache + mod_rewrite / FastCGI often puts SetEnv values in REDIRECT_* or $_SERVER).
 */
function ppd_get_env(string $name): string
{
    $candidates = [
        getenv($name),
        $_SERVER[$name] ?? null,
        $_SERVER['REDIRECT_' . $name] ?? null,
        $_ENV[$name] ?? null,
    ];
    foreach ($candidates as $value) {
        if ($value !== false && $value !== null && trim((string) $value) !== '') {
            return trim((string) $value);
        }
    }
    return '';
}

/**
 * Locate and load PHPMailer classes from standard GoDaddy cPanel deployment locations.
 */
function ppd_load_phpmailer(): bool
{
    $requiredFiles = ['Exception.php', 'PHPMailer.php', 'SMTP.php'];
    $candidates = [
        dirname(__DIR__, 2) . '/PHPMailer',
        dirname(__DIR__) . '/PHPMailer',
        __DIR__ . '/PHPMailer',
    ];

    foreach ($candidates as $candidate) {
        $allExist = true;
        foreach ($requiredFiles as $file) {
            if (!is_file($candidate . '/' . $file)) {
                $allExist = false;
                break;
            }
        }
        if ($allExist) {
            require_once $candidate . '/Exception.php';
            require_once $candidate . '/PHPMailer.php';
            require_once $candidate . '/SMTP.php';
            return true;
        }
    }

    return false;
}

/**
 * Send email via PHPMailer using env SMTP when available, falling back to GoDaddy cPanel local MTA transports.
 *
 * @param array{
 *   to: string,
 *   fromName: string,
 *   replyToEmail: string,
 *   replyToName: string,
 *   subject: string,
 *   htmlBody: string,
 *   altBody: string,
 *   fallbackFrom?: string,
 *   attachments?: array<int, array{path: string, name: string}>,
 *   logPrefix?: string
 * } $options
 */
function ppd_send_mail(array $options): void
{
    $defaultFrom = $options['fallbackFrom'] ?? 'noreply@proplusdata.co';
    $logPrefix = $options['logPrefix'] ?? 'Mail';
    $attachments = $options['attachments'] ?? [];

    $sendWithTransport = static function (callable $configureTransport, string $fromAddress) use (
        $options,
        $attachments
    ): void {
        $mail = new PHPMailer(true);
        $configureTransport($mail);
        $mail->CharSet = 'UTF-8';
        $mail->Sender = $fromAddress;
        $mail->setFrom($fromAddress, $options['fromName']);
        $mail->addAddress($options['to']);
        $mail->addReplyTo($options['replyToEmail'], $options['replyToName']);
        $mail->isHTML(true);
        $mail->Subject = $options['subject'];
        $mail->Body = $options['htmlBody'];
        $mail->AltBody = $options['altBody'];

        foreach ($attachments as $attachment) {
            if (!empty($attachment['path']) && is_file($attachment['path'])) {
                $mail->addAttachment($attachment['path'], $attachment['name'] ?? basename($attachment['path']));
            }
        }

        $mail->send();
    };

    $transports = [];
    $smtpHost = ppd_get_env('SMTP_HOST');
    $smtpUsername = ppd_get_env('SMTP_USERNAME');
    $smtpPassword = ppd_get_env('SMTP_PASSWORD');
    $smtpPort = (int) (ppd_get_env('SMTP_PORT') ?: 587);

    if ($smtpHost !== '' && $smtpUsername !== '' && $smtpPassword !== '') {
        $transports[] = [
            'label' => 'env-smtp',
            'from' => $smtpUsername,
            'setup' => static function (PHPMailer $mail) use ($smtpHost, $smtpUsername, $smtpPassword, $smtpPort): void {
                $mail->isSMTP();
                $mail->Timeout = 8;
                $mail->Host = $smtpHost;
                $mail->SMTPAuth = true;
                $mail->Username = $smtpUsername;
                $mail->Password = $smtpPassword;
                $mail->Port = $smtpPort;
                $mail->SMTPSecure = $smtpPort === 465 ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
            },
        ];
    }

    // Local cPanel transports avoid GoDaddy's outbound port 465/587 firewall blocks.
    $transports[] = [
        'label' => 'php-mail',
        'from' => $defaultFrom,
        'setup' => static function (PHPMailer $mail): void {
            $mail->isMail();
        },
    ];
    $transports[] = [
        'label' => 'sendmail',
        'from' => $defaultFrom,
        'setup' => static function (PHPMailer $mail): void {
            $mail->isSendmail();
        },
    ];
    $transports[] = [
        'label' => 'localhost-relay',
        'from' => $defaultFrom,
        'setup' => static function (PHPMailer $mail): void {
            $mail->isSMTP();
            $mail->Timeout = 8;
            $mail->Host = 'localhost';
            $mail->Port = 25;
            $mail->SMTPAuth = false;
            $mail->SMTPSecure = '';
            $mail->SMTPAutoTLS = false;
        },
    ];
    $transports[] = [
        'label' => 'secureserver-relay',
        'from' => $defaultFrom,
        'setup' => static function (PHPMailer $mail): void {
            $mail->isSMTP();
            $mail->Timeout = 8;
            $mail->Host = 'relay-hosting.secureserver.net';
            $mail->Port = 25;
            $mail->SMTPAuth = false;
            $mail->SMTPSecure = '';
            $mail->SMTPAutoTLS = false;
        },
    ];

    $lastError = '';
    foreach ($transports as $transport) {
        try {
            $sendWithTransport($transport['setup'], $transport['from']);
            return;
        } catch (Throwable $transportError) {
            $lastError = $transport['label'] . ': ' . $transportError->getMessage();
            error_log($logPrefix . ' transport failed (' . $lastError . ')');
        }
    }

    throw new RuntimeException($lastError !== '' ? $lastError : 'Email delivery failed.');
}
