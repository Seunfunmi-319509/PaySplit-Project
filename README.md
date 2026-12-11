# PaySplit — Frontend Engineering Assessment

PaySplit is a salary allocation application that lets users configure fixed and percentage-based rules for wallets and beneficiaries. This repository contains the frontend; authentication, KYC, account provisioning and financial execution are handled by the supplied backend.

## Deliverables

| Deliverable | Where |
| --- | --- |
| Live application (Vercel, pointed at the provided API) | **https://pay-split-project-rose.vercel.app/** |
| Source code | https://github.com/Seunfunmi-319509/PaySplit-Project |
| Tool-choice writeup | [docs/PaySplit-Tool-Choice-Writeup.pdf](docs/PaySplit-Tool-Choice-Writeup.pdf), summarised under [Tool choices](#tool-choices) below |
| Demo video (3–5 minutes) | *Link to be added* |

The sections below cover setup, how to run the app, and an overview of the approach.

## Local setup

Use Node.js compatible with Vite 8 (Node 22.12+ recommended) and npm.

```sh
git clone https://github.com/Seunfunmi-319509/PaySplit-Project.git
cd PaySplit-Project
npm ci
```

Copy `.env.example` to `.env` and configure:

```dotenv
VITE_API_BASE_URL=https://paysplit-be-dev-14573850302.europe-west1.run.app/api/v1
```

```sh
npm run dev
npm run lint
npm run build
npm run preview
```

On Windows PowerShell, use `npm.cmd` if execution policy blocks npm.ps1. Vercel builds the Vite app into `dist`; SPA rewrites support direct route navigation.

## Implementation

- Email registration, verification, password setup, sign-in and recovery.
- Protected dashboard, KYC and income setup.
- Wallets, beneficiaries, split rules and split-run history.
- Transactions, CSV export, profile, security and notification preferences.

The UI uses API-provided account and transaction states rather than simulating successful financial transfers. Monetary amounts are converted to integer minor units at the API boundary. Rule validation checks allocation limits; the backend remains authoritative.

## Tool choices

| Tool | Rationale |
| --- | --- |
| React and JavaScript | Component reuse and familiar language for a time-constrained frontend assessment. |
| Vite | Fast development feedback and production bundling. |
| Tailwind CSS | Responsive styling and shared design tokens alongside custom CSS for Figma-specific layouts. |
| React Router | Public and protected navigation, including direct URLs. |
| Axios | Central API configuration, request timeouts and authentication interceptors. |
| TanStack Query | Server-state caching, loading/error states and mutation invalidation. |
| React Hook Form | Form state and validation with limited rerendering. |
| Recharts | Data-driven salary allocation and cash-flow charts. |
| Lucide | Consistent interface icons where supplied design assets are not used. |
| Figma | Design reference for mobile and desktop layouts. |
| GitHub and Vercel | Version control, review and hosted frontend deployment. |
| ESLint | Static checks for JavaScript and React issues. |

TypeScript and a separate global state library were deferred to keep the assessment scope manageable. Server state is managed with TanStack Query and session state with React context.

## Security and limitations

The frontend uses session-scoped bearer tokens and clears session state on expiry. Vite environment variables are public build-time configuration, not a place for secrets. Never commit admin credentials, tokens or identity documents. Use only authorised sandbox test data.

KYC approval, account availability, supported transfer operations and notification delivery depend on the supplied API. CSV statements are supported; browser printing is not a provider-issued receipt. Final visual fidelity, accessibility and end-to-end financial flows require browser verification. The frontend does not implement the admin portal or payment processing.

## Suggested smoke test

Register and verify email, set a password, sign in, check KYC and salary setup, create a wallet and beneficiary, configure an eligible split rule, inspect transactions and export, refresh a protected route, then sign out. Test mobile and desktop widths and error/empty states. Use the authorised test environment for salary credits and never real funds.

## Regression checks

Run `node --test` for input parsing and API error handling. These checks run offline.
For browser checks, build and preview with the sandbox URL configured. Check 320, 390, 768 and 1440 CSS pixels. On smaller screens the logo appears for five seconds before login. On desktop the landing page opens first. Visit /dashboard signed out and confirm a redirect to /login. Verify keyboard focus, form labels and horizontal overflow on login, signup and password recovery.

If a page fails after a submission, reload and check transaction history before resubmitting. A network timeout alone cannot establish whether a transfer completed.

## Design and browser verification

The [web frames](https://www.figma.com/design/tSE4Nnzqb3KKOvJYCQYNzg/PaySplit--Copy-?node-id=1-8) guide the desktop layouts. The [app frames](https://www.figma.com/design/tSE4Nnzqb3KKOvJYCQYNzg/PaySplit--Copy-?node-id=1-9) guide phone layouts. Browser controls replace OS status bars. Darker active text improves legibility on the light navigation background. On narrow panels, ledger cells show their column labels alongside the values. Desktop keeps the tabular layout.

Check widths of 320, 390, 768, 1024, 1280 and 1440px. Use Tab, Shift+Tab, Enter and Escape. Verify that the mobile menu closes, the original trigger regains focus, the last control clears the navigation, and advanced history filters expand. Check account, notification and transaction states using authorised sandbox data only.

## Verification API

All paths are relative to VITE_API_BASE_URL. The KYC service reads GET /kyc/countries and GET /kyc/status. Profile details go to PUT /kyc/profile. Nigerian verification uses POST /kyc/identity/nigeria. Other supported regions use multipart POST /kyc/identity/international. The selfie goes to multipart POST /kyc/liveness. The page refreshes status and related account queries after successful submissions.

Use only assessment-approved test identities and liveness procedures. Never record an identity number, login secret, account number or verification code in a demo. Identity approval and downstream payment execution require separate sandbox validation.

## Four-minute demo outline

| Time | Screen and narration |
| --- | --- |
| 0:00–0:30 | Show the public landing page and responsive sign-in. Pause recording when entering credentials. Explain that the app uses the hosted PaySplit API. |
| 0:30–1:10 | Open the dashboard. Explain balance visibility, upcoming split information, the allocation chart and how an empty account is presented. |
| 1:10–1:40 | Show the KYC steps and country selection. Explain how the API controls progress. Stop before identity capture unless approved test data is available. |
| 1:40–2:20 | Open the wallet and beneficiary forms. Show the bank selector and explain how account verification gates submission. Close using Escape. |
| 2:20–3:00 | Open split rules. Explain fixed amounts, percentages and allocation limits. If setup is incomplete, show the prerequisite message and describe the intended flow. |
| 3:00–3:35 | Show transaction search, filters, the statement export control and notifications. Describe receipts only when an actual sandbox record is available. |
| 3:35–4:00 | Resize to phone width, show bottom navigation and profile settings, then summarise the test results and any remaining sandbox limitations. |

## Figma fidelity pass (assessment-finalisation)

Mobile screens were re-checked against the latest App Design frames:

- **Home** (`6699:10460`): dark hero with avatar, greeting and notification shortcut; latest notification card; swipeable Salary Account / Total in Wallets / Split Allocation / Next Split Run cards with pager; Complete Onboarding banner; Salary Partition before Cash Flow. Recent activity and wallets stay on desktop and are reachable from the History and Destination tabs on mobile, as in the frames.
- **History** (`6279:7589`): full-width search, All / Wallets / Transfer toggle with Export, month-grouped rows with status badges. Status, direction, date and salary filters remain under "More filters".
- **Destination** (`6330:11220`) and **Split Rules** (`6334:11769`): plain centred title bar in place of the menu header; centred Wallet / Beneficiary toggle with the create action beneath the cards.
- Inputs use the Figma `#EDEDED` field border.

Every figure on these screens comes from the API. Nothing is simulated.

**Deliberate deviations from the frames:** text that would fall below WCAG AA contrast keeps a darker shade of the same hue. This affects white text on `#33A7F5` buttons (kept navy `#0F324A`) and `#33A7F5` link text on white (kept `#0876B9`). Inline links stay underlined so they don't rely on colour alone. The login screen's biometric button and "Switch Account" link are shown as "Soon" items (see below). The iOS status bar in the frames is supplied by the device.

## PRD compliance pass

Checked against the PRD (v1.2), the Frontend role brief and the Project Scope. Where the PRD and Figma differ, the PRD wins. Where the PRD and the API contract differ, the frontend follows the API, because the API is the only way to fulfil anything. Those cases are listed below.

| Requirement | Status |
| --- | --- |
| FR-01 registration with password + confirm | Collected on the sign-up form. The API only accepts a password after email verification (`/auth/password/set` with the setup token), so the password is held in memory only and submitted automatically once the code is verified. After a page reload, the user sets it on the Create Password step. |
| FR-07 copy and share salary account details | Copy the number, or share name, number and bank through the device share sheet (falls back to copying them). |
| FR-09 / FR-12 Save, or Save and Create Split Rule | Both actions are on the Wallet and Beneficiary forms. The rule form opens with the new destination preselected, or opens its existing rule for reconfiguration (one rule per destination). |
| FR-10 / §13 wallet target is informational | Stated under the target field. |
| FR-21 Run Now from the dashboard | Shown when KYC is approved, the salary account is active, there is a balance and at least one rule is active. It links to the reviewed, confirmed Run Now on Split Rules. |
| FR-22 / FR-23 CSV and PDF statements | CSV comes from `/transactions/export`. The API has no PDF endpoint, so "Statement PDF" renders that same CSV export as a print-ready statement for the browser to save as PDF. Nothing is recomputed or invented. |

**API constraints that override the PRD:**
- Rules can only be Active or Paused, so the PRD's Draft rule filter (FR-17) is not offered.
- Wallets have no description field (FR-09), and the API requires an accent colour.
- The PRD gives rule priority as 1 to 10, while the API accepts 1 to 100. The form keeps the PRD's 1 to 10.
- Statements are CSV-only from the API (see the PDF note above).

**Out of scope for this frontend:** the admin portal (FR-29 to FR-33) is a separate app supplied with the assessment. Email delivery, the ledger, idempotency and reconciliation belong to the backend.

## Accessibility audit (WCAG 2.2 AA)

axe-core 4.14 (tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) was run on every route at 390 and 1440 px, with and without data. It was also run on login validation errors and inside every dialog. The result is **0 violations**.

Fixed in this pass:
- Accessible names now contain the visible text (2.5.3): the account button, mobile home greeting and history rows.
- Error text was raised to red-700 (1.4.3).
- The unread-notification dot no longer carries an invalid `aria-label`.
- The mobile summary pager has 24 px targets (2.5.8).
- Search fields wrapped in labels now show a visible focus ring (2.4.7).
- The account menu returns focus to its button when it closes (2.4.3).

Checked by script:
- A Tab sweep reaches every control on every route with a visible focus ring, and never lands on a hidden element.
- Every dialog is named, receives focus on open, closes with Escape and returns focus to its trigger.
- No route overflows horizontally at 320 px.

Automated tools cover part of WCAG. A screen-reader pass with NVDA or VoiceOver is still recommended.

## Figma comparison: all screens

Every frame in the App Design (mobile) and Web App design (desktop) pages was compared against the running app. Where Figma and the PRD disagree, the PRD wins. Where either conflicts with the API contract, the API wins.

**Matched to Figma:** landing page, sign-in and sign-up, mobile Home, History, Destination (lists, wallet and beneficiary details), Split Rules (list, rule details), Profile and its sub-screens, the KYC flow and approval screen, bottom-sheet pop-ups, the setup wizard, and desktop Dashboard, Transactions, Destination, wallet and beneficiary detail pages, Split Rules, KYC, and Profile & Setting.

**Deliberately not built**, with the reason:

| Figma item | Reason |
| --- | --- |
| Analytics page | Greyed out in the Figma file and not required by the PRD. The API has no inflow, success-rate or target-attainment data, so the page could only be filled with invented figures. That would break this project's no-mock-financial-data rule. The salary cash-flow chart and salary partition from that frame are already on the dashboard with real data. |
| Draft rule status | The API supports Active and Paused only. |

**Shown as designed, marked "Soon":** the API has no endpoints for these, but they appear exactly where Figma places them so the designed experience is complete:
- Mobile Profile: 2 Factor Authentication, Device Management, the Biometrics switch, and Delete Account.
- Desktop Profile & Setting: the "Here to help" card with Contact support.
- Sign-in: the biometric button and "Switch Account" link (mobile), and "Remember for 30 days" (desktop). The checkbox stays unticked. Sessions are tab-scoped because the API issues no long-lived refresh token.
- Setup wizard: the "Link Account" step, between Income and Wallets. It explains that card and bank linking isn't available, because it is excluded from v1 (PRD 6.2) and has no endpoint. Salary arrives in the dedicated PaySplit account, so the step can be skipped with Next. It collects no card or account details.

Each carries a visible "Soon" tag and a note that it isn't supported yet. They are announced as unavailable (`aria-disabled`) to assistive technology. Choosing one shows a message that the feature isn't available in this version and that nothing on the account has changed. No request is sent, and nothing pretends to succeed. Wiring each up later only needs the matching API endpoint.

**Notification preferences follow Figma and are fully working:** mobile shows one switch per channel (Push, SMS, Email), and desktop shows channel tabs with a switch for each update type. Each switch saves immediately through `PUT /users/me/notification-preferences` and reverts if the API rejects the change. Email delivery is live; Push and SMS choices are stored for when those channels launch.

**Kept from the PRD over Figma:**
- Password and confirm password on sign-up.
- Account numbers masked by default.
- Rule priority, status and value shown in rule lists.
- Transaction filters (behind a Filters toggle).
- Verification status shown on every KYC step.
- "Save and Create Split Rule" wording.

**Kept for WCAG 2.2 AA over Figma:**
- Navy text on primary-blue buttons.
- Darker link blue.
- 24 px tap targets on the pager dots.
- Underlined inline links.
