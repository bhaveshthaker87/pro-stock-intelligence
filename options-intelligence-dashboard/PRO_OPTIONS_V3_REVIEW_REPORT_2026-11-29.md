# PRO OPTIONS V3 — Review Report (2026-11-29)

## Scope reviewed
- Draft PR #60 and its head branch `feat/pro-options-v3-10of10-hardening`.
- `options-intelligence-dashboard/index.html` (standalone static prototype).
- `options-intelligence-dashboard/README.md`.
- Existing `PRO_OPTIONS_V3_10_OF_10_IMPLEMENTATION_PROMPT.md`.

## PR status at review
PR #60 is open and marked draft; it is not merged. Its change set was documentation-only. The previous prompt was not an implementation and did not make the dashboard live or production-ready.

## Confirmed current prototype boundaries
- No authorized live NSE/broker provider is configured.
- Current dashboard has manual inputs, CSV option-chain import, Black–Scholes calculator, multi-leg expiry payoff, risk calculator, session-local audit and CSV export.
- It does not provide actual Top 10 F&O gainers/losers, direct-click stock analysis, authenticated option-chain snapshots, validated CALL/PUT signals, or historical backtest results.

## Code-level review findings
1. CSV parsing splits rows/fields on commas and does not correctly implement quoted CSV fields; schema and provenance checks are incomplete.
2. Chain validation checks only a small subset of required fields and does not enforce source timestamps, complete contract identity or consistent snapshot metadata.
3. Risk calculator accepts arbitrary percentage input and the UI default is 1%, not the user's ₹100 / 2% default on ₹5,000 capital. It has no 20/25/30% option-premium stop selector or integrated verified-lot trade plan.
4. Strategy payoff chart samples a finite spot interval; its max/min labels can be mistaken for global maximum profit/loss.
5. Greek calculations are theoretical Black–Scholes outputs but have no automated independent reference-vector parity tests in the current project.
6. The browser prototype uses string-built HTML for imported rows. Escaping exists for some fields, but a full XSS review and safer DOM construction are needed.
7. Audit log is in-memory for the current session; it is not durable server-side audit storage.
8. Canvas chart needs responsive/high-DPI and accessible table/text verification.

## Updated specification
The implementation prompt has been revised to v2 with:
- Mandatory inspect-before-code baseline audit.
- Specific current-code defects and required fixes.
- Correct ₹5,000 capital / 2% / ₹100 default risk ceiling.
- Explicit premium SL 20%, 25%, 30% and integer-lot constraints.
- CSV parser, contract/quote freshness, PCR scope, Greeks units, strategy payoff and XSS requirements.
- Staged delivery: offline correctness → provider foundation → live movers/direct-click → signal/risk gates → backtest/paper qualification.
- Measurable weighted scorecard and hard release blockers.

## Execution status
- [x] Review existing draft PR and inspect current dashboard source.
- [x] Update implementation prompt to expert v2.
- [ ] Implement offline correctness fixes.
- [ ] Add and execute automated tests.
- [ ] Configure an authorized market-data provider.
- [ ] Implement live Top 10 gainers/losers and direct-click analysis.
- [ ] Complete independent backtesting and paper-trading qualification.

## Honest quality assessment
Prompt/documentation quality is improved; software quality has not yet been upgraded by this documentation-only commit. Current live-data and signal readiness remains NOT IMPLEMENTED. Do not call the product 10/10 or live-trading-ready.


## Execution update — 2026-11-29

### Implemented in this pass
- Added `options-core.js` with RFC-style quoted CSV parsing, file-size guard, option-chain field/duplicate/crossed-market validation and pure premium-risk sizing.
- Updated Risk Manager defaults to ₹5,000 capital, 2% risk input (hard maximum 2%), ₹100 hard cap and premium stop selector 20% / 25% / 30%.
- Risk calculation now uses entry premium × stop percentage × verified integer lot size, adds cost buffer and rejects fractional lots or risk settings above 2%.
- Added Node built-in test suite for CSV quoted commas/escaped quotes, malformed CSV, duplicate/crossed chain rows, ₹100 cap and integer-lot / risk boundary cases.
- Added a dedicated GitHub Actions workflow for the options core test suite, independent of the Android APK workflow.
- Added an autonomous expert execution prompt and documented the test command.

### Verification status
- Dedicated GitHub Actions run [#4](https://github.com/bhaveshthaker87/pro-stock-intelligence/actions/runs/46243684063) completed successfully; its `Run deterministic options core tests` step passed. The suite contains 5 top-level Node tests.
- No local test execution is claimed from this connector session.
- No live provider, complete F&O movers, direct-click analysis, validated live signal engine or historical options backtest has been implemented.

### Remaining known work
- Inspect and complete browser integration testing for the module-based dashboard.
- Expand test coverage for Black–Scholes parity vectors, PCR, payoff/break-even and provider freshness.
- Improve chain validation UX so all errors and provenance blockers are surfaced, not only counts.
- Verify imported data timestamp/provenance and prevent any unverified CSV from passing execution gates.
- Implement authorized provider adapters only after legal entitlement and server-side credential configuration.
- Implement full F&O movers, selected-symbol analysis, paper ledger and point-in-time backtesting only when valid data is available.
