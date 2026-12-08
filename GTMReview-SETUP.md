# 2026 GTM Review sheet setup

The submission endpoint reads these values from the PHP server environment. Do not add the private key to React, `public/`, source control, or a frontend `.env` file.

- `GOOGLE_SHEETS_SPREADSHEET_ID`: the destination spreadsheet ID (the ID only, with no trailing slash)
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: the service account email
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`: the private key, with newlines preserved or represented as `\n`

Enable the Google Sheets API for the service account's Google Cloud project, then share the destination spreadsheet with the service account as an Editor. On the first completed assessment, the endpoint renames the spreadsheet `2026 GTM Review`, creates formatted `Overview` and `Responses` tabs, and appends the submission. The Overview tab contains live response and score summaries; Responses has frozen identity columns, question text in its headers, and all 7 ratings (maximum score: 35).

If the existing response headers do not match the current seven-question assessment, the endpoint preserves the existing `Overview` and `Responses` tabs under `Overview Archive (previous format)` and `Responses Archive (previous format)` (with a numeric suffix if needed), then creates fresh tabs for the current questions.

The React page posts only to `/api/gtm-review-submit.php`. The server validates the email and every rating again before writing. If the spreadsheet ID belongs to a spreadsheet that does not exist, create the spreadsheet first and provide its ID.
