# Kynite Dynamics Assessment Collection

The [assessment launcher](practice/index.html) links five independent certification practice exams. The launcher uses local architectural imagery, Cormorant Garamond, and Inter. The five examinations retain their original visual designs, question banks, simulation workspaces, study links, and browser storage keys.

| Examination | Entry point | Available practice |
| --- | --- | --- |
| Microsoft Azure Fundamentals, AZ-900 | [Azure](index.html) | Three rotating forms, 45-minute sprint, recall, matching labs, hard questions, recent misses |
| CompTIA A+ Core 1, 220-1201 | [Hardware](practice/hardware.html) | Three rotating forms, memory, interactive PBQs, hard questions, recent misses |
| CompTIA A+ Core 2, 220-1202 | [Software](practice/software.html) | Three forms in study or timed mode, difficulty drills, PBQs, recall, missed-item review |
| CompTIA Network+, N10-009 | [Networking](practice/network.html) | Three rotating forms, timed sprint, recall, diagnostic labs, hard questions, recent misses |
| CompTIA Security+, SY0-801 | [Security](practice/security.html) | Three rotating forms, acronyms, interactive PBQs, hard questions, recent misses |

Each bank contains 300 questions. All five offer a 70-question assessment alongside the existing modes. The selector shuffles the bank, compares both IDs and normalized prompts, and uses every unique question available in a smaller bank. Single- and multi-select questions retain their answer mappings when choices change position. Labs retain partial credit. Correct and incorrect are counts of fully correct and remaining questions. The percentage includes earned lab credit.

## Local development

Use Node.js 22 or later and npm. From the repository root run the following commands.

```sh
npm ci
npm run build
npm test
npx playwright install chromium
npm run test:browser
python -m http.server 8000
```

Open `http://localhost:8000/practice/index.html`. The browser test suite starts its own loopback server and runs without live Google services. Set `BROWSER_EXECUTABLE` to use an installed Chromium browser. For a local practice-only preview, set `endpoint` to an empty string in `assets/config.js` in your local checkout. A connected build requires network access to register an attempt. A completed registered attempt can wait locally for connectivity.

## Repository layout

| Location | Purpose |
| --- | --- |
| `index.html`, `practice/*.html` | Existing public entry points and exam presentation |
| `banks/*.json`, `catalog.json` | Original question data and exam registry |
| `src/core.js`, `src/platform.js` | Sampling, scoring, identification, receipt and retry handling |
| `src/rotation.js`, `src/exams/*.js` | Rotating-form engine and exam-specific labs, navigation and review |
| `assets/` | Production bundles, endpoint configuration, launcher styling, local fonts and photographs |
| `backend/`, `scripts/build.cjs` | Apps Script service, manifest and source for the build |
| `tests/` | Bank, scoring, service and browser regression tests |

## Reporting and deployment

The public endpoint is configured once in `assets/config.js`. Each attempt starts with a server-issued signed ticket associating the attempt ID, participant, examination, mode and question IDs. The service scores answer sets against a trusted snapshot generated from the banks. Browser-delivered study keys can be inspected. These practice results measure learning and are unsuitable for proctored credentialing.

The script writes a single canonical row to **All Results**. Examination tabs, charts, and student statistics read from that table. Set **Configuration → B2** to a percentage between 0% and 100%. New attempts use the threshold in effect when they register. The workbook uses America/New_York. Whole-day dates and times are separate numeric fields, and duration uses elapsed-time formatting.

1. Start with a private copy of the configured dashboard for a new installation. Preserve its tab names, twelve result columns and formulas.
2. Open **Extensions → Apps Script** in the destination spreadsheet. Run `npm run build`. The generated `.private/Code.gs` contains the service and its trusted grading data. Copy it into the bound project and use `backend/appsscript.json` as the manifest. The owner can also push those two files using Google's clasp CLI.
3. In the private project's Script Properties set `PRODUCTION_BOOK` to the reporting spreadsheet ID and `SIGNING_KEY` to a cryptographically random secret of at least 32 bytes. Store private access configuration only in the bound project. Preserve the signing key on normal updates so existing signed sessions stay valid.
4. As owner, authorize the script's Google Sheets scope. Use **Deploy → New deployment → Web app**, execute as the deploying owner, and allow **Anyone** for a public Pages launcher. This permits public exam registration and submission. The endpoint has no operation for reading student records.
5. Set the versioned web app's HTTPS `/exec` URL in `assets/config.js`. Serve the repository from the existing GitHub Pages branch. Commit the generated minified assets with source changes. A build, external CDN or secret on the Pages host is unnecessary.
6. For subsequent releases, rebuild and upload the service, then edit the existing web app deployment to point to a new version. This preserves the endpoint. Test an ordinary attempt end to end against a private test copy before switching deployments.

## Adding an examination

Add its question bank and catalog entry. Use stable question IDs and the schema of the corresponding existing engine. Register the new adapter and its forms and modes in the build. Add an entry page using the same shared bundles and add a directory card. Call the shared selector for mixed practice, use the shared registration before creating an attempt, and call the shared completion handler before showing results. Rebuild the client and trusted server keys together. The server creates a missing per-exam results tab on the first write. Add the examination to the dashboard comparison range and charts when expanding the catalog.

## Maintenance and troubleshooting

- Keep bank IDs and grading keys stable across releases with active attempts. Make a private workbook copy before changes to analytics formulas.
- A reporting confirmation follows a successful server response. If offline, the browser queues each submission under its attempt ID and retries on reconnection, page load, and a periodic check. Return to an exam page in the same browser to resume retries. Clearing site data removes pending work. Registered tickets have a 30-day submission window.
- If registration fails, verify the deployed URL ends in `/exec`, the owner has granted Google Sheets access, both required script properties exist, the release contains the current bank, and the rate limit has cleared.
- Review **Executions** in the private Apps Script project for operational events. Match an event's attempt ID to column L. The script logs operational details without logging participants' names or their answers.
- Keep the spreadsheets restricted and limit editor access to trusted maintainers. Workbook editors can access its bound project. Grant examination participants only the public launcher URL.
- The service validates request size, IDs, choices and name format, escapes formula-leading strings before writing, and serializes submissions under a script lock. It checks the canonical attempt ID before appending. Apps Script quotas and cache-based throttling limit capacity. After an interruption, check **All Results** for the attempt ID.

The supplied fonts are licensed under the SIL Open Font License. License texts are included in `assets/`. Architectural photographs are served locally from Unsplash images 1600210492486-724fe5c67fb0, 1486406146926-c627a92ad1ab, 1497366811353-6870744d04b2 and 1497366754035-f200968a6e72.

