<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/mail-helper.php';

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

function googleRequest(string $method, string $url, string $token, ?array $body = null): array
{
    $curl = curl_init($url);
    $headers = ['Authorization: Bearer ' . $token, 'Accept: application/json'];
    if ($body !== null) $headers[] = 'Content-Type: application/json';
    curl_setopt_array($curl, [
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 25,
    ]);
    if ($body !== null) curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($body));
    $raw = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $error = curl_error($curl);
    curl_close($curl);
    if ($raw === false || $status < 200 || $status >= 300) {
        error_log('GTM sheet request failed (' . $status . '): ' . $error . ' ' . (string) $raw);
        throw new RuntimeException('Google Sheets could not save this review. Please try again shortly.');
    }
    return json_decode((string) $raw, true) ?: [];
}

function googleAccessToken(string $serviceEmail, string $privateKey): string
{
    $now = time();
    $encode = static fn(string $value): string => rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    $header = $encode(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
    $claims = $encode(json_encode([
        'iss' => $serviceEmail,
        'scope' => 'https://www.googleapis.com/auth/spreadsheets',
        'aud' => 'https://oauth2.googleapis.com/token',
        'iat' => $now,
        'exp' => $now + 3600,
    ]));
    $unsigned = $header . '.' . $claims;
    $key = openssl_pkey_get_private($privateKey);
    if ($key === false || !openssl_sign($unsigned, $signature, $key, OPENSSL_ALGO_SHA256)) {
        throw new RuntimeException('Google Sheets credentials are not configured correctly.');
    }
    $jwt = $unsigned . '.' . $encode($signature);
    $curl = curl_init('https://oauth2.googleapis.com/token');
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query(['grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer', 'assertion' => $jwt]),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
    ]);
    $raw = curl_exec($curl);
    $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    $response = json_decode((string) $raw, true) ?: [];
    if ($status < 200 || $status >= 300 || empty($response['access_token'])) {
        error_log('GTM Google token exchange failed (' . $status . ').');
        throw new RuntimeException('Google Sheets authentication failed. Please try again later.');
    }
    return $response['access_token'];
}

function isCorporateEmail(string $email): bool
{
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) return false;
    $domain = strtolower(substr(strrchr($email, '@') ?: '', 1));
    $personalDomains = [
        'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.uk', 'yahoo.in', 'outlook.com', 'hotmail.com', 'live.com',
        'msn.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.net',
        'mail.com', 'yandex.com', 'yandex.ru', 'zoho.com', 'fastmail.com', 'tuta.com', 'tutanota.com', 'hey.com',
        'rediffmail.com', 'inbox.com', 'qq.com', '163.com', '126.com', 'naver.com', 'daum.net',
    ];
    return !in_array($domain, $personalDomains, true);
}

function sheetRequest(string $method, string $baseUrl, string $token, ?array $body = null): array
{
    return googleRequest($method, $baseUrl, $token, $body);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(405, ['error' => 'Method not allowed.']);
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16000) respond(413, ['error' => 'Request is too large.']);

$input = json_decode(file_get_contents('php://input') ?: '', true);
$email = trim((string) ($input['email'] ?? ''));
$answers = $input['answers'] ?? null;
if (!isCorporateEmail($email)) respond(422, ['error' => 'Enter a valid corporate email address.']);
if (!is_array($answers) || count($answers) !== 7) respond(422, ['error' => 'The review must include all 7 answers.']);
$ratings = array_values($answers);
foreach ($ratings as $rating) {
    if (!is_int($rating) || $rating < 1 || $rating > 5) respond(422, ['error' => 'Each answer must be a rating from 1 to 5.']);
}

$sheetsConfig = [];
foreach ([dirname(__DIR__, 2) . '/gtm-sheets-config.php', __DIR__ . '/gtm-sheets-config.php'] as $configPath) {
    if (is_file($configPath)) {
        $loaded = require $configPath;
        if (is_array($loaded)) {
            $sheetsConfig = $loaded;
            break;
        }
    }
}

$spreadsheetId = ppd_get_env('GOOGLE_SHEETS_SPREADSHEET_ID') ?: trim((string) ($sheetsConfig['spreadsheet_id'] ?? ''));
$serviceEmail = ppd_get_env('GOOGLE_SERVICE_ACCOUNT_EMAIL') ?: trim((string) ($sheetsConfig['service_email'] ?? ''));
$rawPrivateKey = ppd_get_env('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY') ?: (string) ($sheetsConfig['private_key'] ?? '');
$privateKey = str_replace('\\n', "\n", $rawPrivateKey);
if ($spreadsheetId === '' || $serviceEmail === '' || $privateKey === '') {
    error_log('GTM Google Sheets environment variables are missing.');
    respond(503, ['error' => 'Review saving is not configured yet. Please contact ProPlus Data.']);
}

$categories = [
    ['Market Signals & Revenue Opportunities', [
        'How well did your team connect the dots between market signals, buyer activity, and revenue opportunities?',
    ]],
    ['Technology Replacement Opportunities', [
        'How effectively did your team identify technology replacement opportunities across target accounts to drive competitive wins?',
    ]],
    ['Renewals, New Logos & Retention', [
        'How well did you stay ahead of upcoming renewals, win new logos, and reduce churn without last-minute surprises?',
    ]],
    ['Product-Level Buying Signals', [
        'How well did your team spot product-level buying signals before prospects made their intentions obvious?',
    ]],
    ['Buying Group Intelligence', [
        'How well did you identify the right decision-makers and influencers within your target accounts?',
    ]],
    ['Future Technology Investments', [
        'How well did you identify future technology investments that could create new revenue opportunities?',
    ]],
    ['Pipeline Predictability', [
        'How predictable was your pipeline this year? Did you stay in control, or did it keep you guessing?',
    ]],
];
$headers = ['Submitted at', 'Corporate email', 'Total score / 35', 'GTM profile'];
foreach ($categories as [$name]) $headers[] = $name . ' score';
$questionNumber = 1;
foreach ($categories as [, $questions]) foreach ($questions as $question) $headers[] = sprintf('Q%02d · %s', $questionNumber++, $question);

try {
    $score = array_sum($ratings);
    $bands = [[32, 'THE INTELLIGENCE-LED GTM'], [29, 'THE STRATEGIC GTM'], [22, 'THE DATA-INFORMED GTM'], [15, 'THE DEVELOPING GTM'], [7, 'THE REACTIVE GTM']];
    $profile = 'THE REACTIVE GTM';
    foreach ($bands as [$minimum, $title]) if ($score >= $minimum) { $profile = $title; break; }
    $dimensionScores = [];
    $offset = 0;
    foreach ($categories as [, $questions]) {
        $dimensionScores[] = array_sum(array_slice($ratings, $offset, count($questions)));
        $offset += count($questions);
    }

    $token = googleAccessToken($serviceEmail, $privateKey);
    $spreadsheetUrl = 'https://sheets.googleapis.com/v4/spreadsheets/' . rawurlencode($spreadsheetId);
    $metadata = sheetRequest('GET', $spreadsheetUrl . '?fields=properties(title),sheets(properties(sheetId,title))', $token);
    $knownSheets = [];
    foreach (($metadata['sheets'] ?? []) as $sheet) $knownSheets[$sheet['properties']['title']] = (int) $sheet['properties']['sheetId'];

    $requests = [];
    if (($metadata['properties']['title'] ?? '') !== '2026 GTM Review') {
        $requests[] = ['updateSpreadsheetProperties' => ['properties' => ['title' => '2026 GTM Review'], 'fields' => 'title']];
    }
    foreach (['Overview', 'Responses'] as $title) {
        if (!isset($knownSheets[$title])) $requests[] = ['addSheet' => ['properties' => ['title' => $title, 'gridProperties' => ['hideGridlines' => true, 'frozenRowCount' => 1, 'columnCount' => $title === 'Responses' ? 18 : 26]]]];
    }
    if ($requests) sheetRequest('POST', $spreadsheetUrl . ':batchUpdate', $token, ['requests' => $requests]);
    if (!isset($knownSheets['Overview']) || !isset($knownSheets['Responses'])) {
        $metadata = sheetRequest('GET', $spreadsheetUrl . '?fields=sheets(properties(sheetId,title))', $token);
        foreach (($metadata['sheets'] ?? []) as $sheet) $knownSheets[$sheet['properties']['title']] = (int) $sheet['properties']['sheetId'];
    }
    if (isset($knownSheets['Responses'])) {
        $existingHeader = sheetRequest('GET', $spreadsheetUrl . '/values/' . rawurlencode('Responses!A1:R1'), $token);
        if (!empty($existingHeader['values']) && array_values($existingHeader['values'][0]) !== $headers) {
            $requests = [];
            foreach (['Overview', 'Responses'] as $title) {
                if (!isset($knownSheets[$title])) continue;
                $archiveTitle = $title . ' Archive (previous format)';
                $archiveNumber = 1;
                while (isset($knownSheets[$archiveTitle])) $archiveTitle = $title . ' Archive (previous format) ' . $archiveNumber++;
                $requests[] = ['updateSheetProperties' => [
                    'properties' => ['sheetId' => $knownSheets[$title], 'title' => $archiveTitle],
                    'fields' => 'title',
                ]];
            }
            foreach (['Overview', 'Responses'] as $title) {
                $requests[] = ['addSheet' => ['properties' => [
                    'title' => $title,
                    'gridProperties' => ['hideGridlines' => true, 'frozenRowCount' => 1, 'columnCount' => $title === 'Responses' ? 18 : 26],
                ]]];
            }
            sheetRequest('POST', $spreadsheetUrl . ':batchUpdate', $token, ['requests' => $requests]);
            $metadata = sheetRequest('GET', $spreadsheetUrl . '?fields=sheets(properties(sheetId,title))', $token);
            $knownSheets = [];
            foreach (($metadata['sheets'] ?? []) as $sheet) $knownSheets[$sheet['properties']['title']] = (int) $sheet['properties']['sheetId'];
        }
    }
    if (!isset($knownSheets['Overview'], $knownSheets['Responses'])) throw new RuntimeException('The review worksheets could not be created.');
    $overviewId = $knownSheets['Overview'];
    $responsesId = $knownSheets['Responses'];
    $responseRange = rawurlencode('Responses!A1:R1');
    $existingHeader = sheetRequest('GET', $spreadsheetUrl . '/values/' . $responseRange, $token);
    if (empty($existingHeader['values'])) {
        $overviewValues = [
            ['2026 GTM REVIEW'],
            ['Assessment responses and score summary'],
            ['LIVE SUMMARY'],
            ['Total responses', '=COUNTA(Responses!B2:B)'],
            ['Average score', '=IFERROR(AVERAGE(Responses!C2:C),0)'],
            [''],
            ['GTM dimension', 'Average score / 5', 'Responses'],
        ];
        $responseColumn = 5;
        foreach ($categories as [$name, $questions]) {
            $column = '';
            $number = $responseColumn;
            while ($number > 0) { $remainder = ($number - 1) % 26; $column = chr(65 + $remainder) . $column; $number = intdiv($number - 1, 26); }
            $overviewValues[] = [$name, '=IFERROR(AVERAGE(Responses!' . $column . '2:' . $column . '),0)', '=COUNTA(Responses!B2:B)'];
            $responseColumn += 1;
        }
        sheetRequest('POST', $spreadsheetUrl . '/values:batchUpdate', $token, ['valueInputOption' => 'USER_ENTERED', 'data' => [
            ['range' => 'Responses!A1:R1', 'values' => [$headers]],
            ['range' => 'Overview!A1:C14', 'values' => $overviewValues],
        ]]);
        sheetRequest('POST', $spreadsheetUrl . ':batchUpdate', $token, ['requests' => [
            ['updateSheetProperties' => ['properties' => ['sheetId' => $responsesId, 'gridProperties' => ['frozenRowCount' => 1, 'frozenColumnCount' => 4, 'hideGridlines' => true, 'columnCount' => 18]], 'fields' => 'gridProperties.frozenRowCount,gridProperties.frozenColumnCount,gridProperties.hideGridlines,gridProperties.columnCount']],
            ['updateSheetProperties' => ['properties' => ['sheetId' => $overviewId, 'gridProperties' => ['hideGridlines' => true]], 'fields' => 'gridProperties.hideGridlines']],
            ['repeatCell' => ['range' => ['sheetId' => $responsesId, 'startRowIndex' => 0, 'endRowIndex' => 1], 'cell' => ['userEnteredFormat' => ['backgroundColor' => ['red' => 0.035, 'green' => 0.055, 'blue' => 0.12], 'textFormat' => ['foregroundColor' => ['red' => 0.75, 'green' => 1, 'blue' => 0.38], 'bold' => true, 'fontSize' => 10], 'verticalAlignment' => 'MIDDLE', 'wrapStrategy' => 'WRAP']], 'fields' => 'userEnteredFormat']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $responsesId, 'dimension' => 'ROWS', 'startIndex' => 0, 'endIndex' => 1], 'properties' => ['pixelSize' => 74], 'fields' => 'pixelSize']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $responsesId, 'dimension' => 'COLUMNS', 'startIndex' => 0, 'endIndex' => 1], 'properties' => ['pixelSize' => 175], 'fields' => 'pixelSize']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $responsesId, 'dimension' => 'COLUMNS', 'startIndex' => 1, 'endIndex' => 2], 'properties' => ['pixelSize' => 240], 'fields' => 'pixelSize']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $responsesId, 'dimension' => 'COLUMNS', 'startIndex' => 2, 'endIndex' => 3], 'properties' => ['pixelSize' => 110], 'fields' => 'pixelSize']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $responsesId, 'dimension' => 'COLUMNS', 'startIndex' => 4, 'endIndex' => 11], 'properties' => ['pixelSize' => 190], 'fields' => 'pixelSize']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $responsesId, 'dimension' => 'COLUMNS', 'startIndex' => 11, 'endIndex' => 18], 'properties' => ['pixelSize' => 280], 'fields' => 'pixelSize']],
            ['repeatCell' => ['range' => ['sheetId' => $overviewId, 'startRowIndex' => 0, 'endRowIndex' => 1, 'startColumnIndex' => 0, 'endColumnIndex' => 3], 'cell' => ['userEnteredFormat' => ['backgroundColor' => ['red' => 0.035, 'green' => 0.055, 'blue' => 0.12], 'textFormat' => ['foregroundColor' => ['red' => 0.75, 'green' => 1, 'blue' => 0.38], 'bold' => true, 'fontSize' => 20], 'verticalAlignment' => 'MIDDLE']], 'fields' => 'userEnteredFormat']],
            ['mergeCells' => ['range' => ['sheetId' => $overviewId, 'startRowIndex' => 0, 'endRowIndex' => 1, 'startColumnIndex' => 0, 'endColumnIndex' => 3], 'mergeType' => 'MERGE_ALL']],
            ['repeatCell' => ['range' => ['sheetId' => $overviewId, 'startRowIndex' => 6, 'endRowIndex' => 7, 'startColumnIndex' => 0, 'endColumnIndex' => 3], 'cell' => ['userEnteredFormat' => ['backgroundColor' => ['red' => 0.035, 'green' => 0.055, 'blue' => 0.12], 'textFormat' => ['foregroundColor' => ['red' => 0.75, 'green' => 1, 'blue' => 0.38], 'bold' => true], 'verticalAlignment' => 'MIDDLE']], 'fields' => 'userEnteredFormat']],
            ['repeatCell' => ['range' => ['sheetId' => $overviewId, 'startRowIndex' => 7, 'endRowIndex' => 14, 'startColumnIndex' => 1, 'endColumnIndex' => 2], 'cell' => ['userEnteredFormat' => ['numberFormat' => ['type' => 'NUMBER', 'pattern' => '0.00'], 'textFormat' => ['bold' => true, 'foregroundColor' => ['red' => 0.35, 'green' => 0.55, 'blue' => 0.05]]]], 'fields' => 'userEnteredFormat.numberFormat,userEnteredFormat.textFormat']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $overviewId, 'dimension' => 'COLUMNS', 'startIndex' => 0, 'endIndex' => 1], 'properties' => ['pixelSize' => 300], 'fields' => 'pixelSize']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $overviewId, 'dimension' => 'COLUMNS', 'startIndex' => 1, 'endIndex' => 3], 'properties' => ['pixelSize' => 160], 'fields' => 'pixelSize']],
            ['updateDimensionProperties' => ['range' => ['sheetId' => $overviewId, 'dimension' => 'ROWS', 'startIndex' => 0, 'endIndex' => 1], 'properties' => ['pixelSize' => 48], 'fields' => 'pixelSize']],
        ]]);
    }

    $row = [gmdate('Y-m-d H:i:s') . ' UTC', strtolower($email), $score, $profile, ...$dimensionScores, ...$ratings];
    sheetRequest('POST', $spreadsheetUrl . '/values/' . rawurlencode('Responses!A:R') . ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS', $token, ['majorDimension' => 'ROWS', 'values' => [$row]]);
    respond(200, ['ok' => true]);
} catch (Throwable $error) {
    error_log('GTM report submission error: ' . $error->getMessage());
    respond(502, ['error' => $error->getMessage() ?: 'We could not save your review. Please try again.']);
}
