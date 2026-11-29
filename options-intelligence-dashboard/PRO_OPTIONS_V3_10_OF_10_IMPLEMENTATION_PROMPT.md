# PRO OPTIONS V3 — Expert Implementation Prompt v2 (Review-Gated)

**Purpose:** Convert the existing `options-intelligence-dashboard/` static research prototype into a trustworthy NSE F&O decision-support product. This is an implementation contract for an engineering agent, not a claim that features already exist.

**Repository:** `bhaveshthaker87/pro-stock-intelligence`  
**Scope:** `options-intelligence-dashboard/` only.  
**Forbidden scope:** Android source, Gradle, WebView assets/navigation, Android CI/release, unrelated stock fundamentals dashboard.  
**Delivery model:** Dedicated feature branch and draft PR; never merge/deploy automatically.

---

## 0. Mandatory first action: inspect before coding

1. Read the complete current dashboard, README, existing tests, workflows and all related options/market-data code before changing anything.
2. Produce a baseline inventory: working features, defects, dependencies, current runtime assumptions, security exposure, and missing provider entitlements.
3. Do not duplicate an existing module or replace working calculations without parity tests.
4. Treat the current prototype as offline/manual-input research software. It has no authorized live NSE/broker feed, no authenticated chain, no production signal engine and no validated backtest.
5. Preserve existing Greeks calculator, strategy payoff, risk calculator, CSV import and audit/export unless a regression is proven and fixed.
6. Record baseline tests and current failures. Never report a test as passed unless it was actually executed and its command/output is captured.

## 1. Review findings that must be fixed

The current static prototype and earlier specification have gaps. Explicitly address each one:

- **No live provider:** do not fabricate live gainers/losers or option signals. Create a provider interface and honest unavailable state; enable real feed only after legal authorization and integration tests.
- **CSV parser is unsafe/incomplete:** current comma-splitting parser does not support quoted commas/escaped quotes, does not enforce a complete schema, and may accept malformed numeric fields. Replace with a tested RFC 4180-compatible parser or a small well-maintained dependency; enforce file-size/row limits.
- **CSV validation is too shallow:** validate required columns, symbol, expiry, strike, CE/PE, positive finite quote fields, non-negative OI/volume, IV units/range, bid ≤ ask, duplicate contract identity, timestamp, timezone, mixed expiries/symbols and source metadata. Do not silently coerce invalid fields to zero.
- **No selected-stock direct-click flow:** build the Gainers/Losers list and selected-symbol detail route as separate stateful workspaces. A row click must select that symbol and fetch only its detail; no whole-market rescan.
- **Risk defaults mismatch user's rule:** account capital default ₹5,000; maximum planned risk default 2% (₹100) and hard ceiling 2% unless user explicitly changes it. Do not silently default to 1%. Keep premium SL selector 20%, 25%, 30%; clearly distinguish stop distance from account risk.
- **No premium stop selector / trade plan:** add it only after quote and lot-size validation. For a long option, stop premium is entry × (1 − selected stop %); loss per lot is entry-to-stop premium difference × verified lot size, plus known costs/slippage. Show gap/illiquidity risk; a stop is not a guaranteed loss cap.
- **Risk math must use integer lots:** no fractional lot suggestions. If one lot exceeds the ₹100 risk budget or ₹5,000 cash outlay, output NO TRADE / NOT AFFORDABLE. Never fake a smaller lot.
- **Greeks calculator needs numerical verification:** document day-count convention, rate/dividend units, annualized IV, theta per calendar day, vega/rho per one percentage point, dividend treatment and expiry behavior. Add reference-vector parity tests and explicit domain guards. Never label theoretical Black–Scholes outputs as exchange Greeks.
- **Strategy payoff labels are misleading if range-limited:** chart extrema are only within the plotted spot interval. Label them “within plotted range”; calculate break-even points numerically where possible; detect unbounded payoff cases analytically or label as not established. Include lot multiplier only when verified; current calculator quantity means units.
- **Canvas chart responsiveness:** use ResizeObserver or equivalent supported implementation, device pixel ratio scaling and accessible textual table alternative. Do not make chart the only representation.
- **Audit log is session-only:** make the retention scope explicit; export audit rows including schema version, timestamp, selected inputs and calculation version. Do not claim durable server audit unless a backend exists.
- **Security:** escape all untrusted data, avoid unsafe innerHTML for user-controlled fields, validate uploaded file content and size, revoke object URLs after download completion, and test XSS payloads in CSV.
- **UI/data-state mismatch:** every data view must visibly distinguish LIVE, DELAYED, EOD, STALE, USER-IMPORTED, SYNTHETIC-TEST and UNAVAILABLE. Synthetic fixtures must never leak into production market tables.

Do not merely append this checklist to documentation. Implement the safe local fixes and tests; clearly separate items blocked by provider access.

## 2. User-facing product behavior

### 2.1 Dashboard defaults

- Locale: India; currency INR; timezone Asia/Kolkata.
- Default capital: ₹5,000.
- Default maximum planned account risk: 2% = ₹100. This is a hard default ceiling, not a promise that losses cannot exceed it.
- Premium stop selector: 20%, 25%, 30%.
- Holding style: Intraday or 1–3 trading days.
- Monthly expiry: resolve from current official contract master; do not calculate from a hard-coded weekday rule.
- Primary output must be concise Gujarati with English market terms where clearer.

### 2.2 Market movers workspace

When an authorized provider is configured:
- Show Top 10 F&O gainers and Top 10 F&O losers in separate lists.
- Each row must show symbol, CMP, absolute change, percentage change, volume, source, exchange timestamp, received timestamp and freshness badge.
- Compare only same-session, comparable timestamps and same instrument universe. Explain whether gainers/losers are based on cash-market underlying prices or futures prices; do not mix.
- Exclude missing, stale, invalid and non-comparable rows; show excluded-row count and reasons.
- Include search over the complete current F&O contract master, not a static curated list.
- On row click, preserve selected symbol and launch only that symbol's option analysis. Show loading, no-contract, stale, provider error and successful states.
- If no authorized live provider exists, render a visible “LIVE DATA NOT CONNECTED” state and do not show invented market movers. Test fixtures are confined to test mode.

### 2.3 Stock analysis and verdict

Return one verdict only:
- **CALL BIAS** — verified evidence leans bullish;
- **PUT BIAS** — verified evidence leans bearish;
- **NO TRADE** — missing/stale/conflicting data, poor liquidity, unaffordable lot or failed entry confirmation.

A bias is not a buy instruction. Explain in Gujarati. Show 2–3 strongest evidence points, one invalidation condition, and data provenance. Do not force a directional verdict or publish fabricated win probabilities.

Evaluate only when relevant, valid and timestamp-aligned:
- cash underlying CMP and intraday candles;
- VWAP from valid intraday trade/interval data;
- volume versus stated historical baseline;
- futures quote, basis, volume, OI and price/OI interpretation;
- option chain OI and change in OI, PCR with explicit scope, IV, Greeks;
- bid/ask spread and depth/liquidity;
- sector/index context;
- company-specific news/corporate events with publication time/source.

Missing data reduces confidence and may force NO TRADE. A technical or OI pattern is an interpretation, not proof of future direction.

### 2.4 Trade plan gate

Show strike, expiry, CE/PE, lot size, entry trigger, premium SL, target, lots, premium outlay, estimated costs, risk in rupees, risk % and reward:risk only if every required input is verified.

Required gates:
1. Active F&O contract verified.
2. Exact expiry/strike/option type verified.
3. Quote timestamp and freshness within configured threshold.
4. Bid/ask valid and spread under configurable liquidity threshold.
5. Lot size/tick size current and verified.
6. Entry trigger confirmed; no chasing a stale LTP.
7. Premium stop and target calculation reproducible.
8. Total planned risk ≤ ₹100 at default ₹5,000 capital and ≤ configured risk cap.
9. Cash outlay including known costs ≤ available capital.
10. No contract ban/suspension/corporate-action ambiguity or provider error.

If any gate fails, display NO TRADE or BIAS ONLY — NOT EXECUTABLE, with exact reason. Never override a failed gate based on a high score.

---

## 3. Data-source and compliance rules

1. Use official NSE resources only in ways allowed by NSE terms and technical controls, or an authorized/licensed market-data provider. Confirm that display, caching, redistribution and commercial/personal use are permitted.
2. Do not scrape authenticated/private pages, bypass 403/anti-bot controls, spoof headers/identities, rotate IPs, defeat rate limits, or use a user's browser session without an explicitly supported secure integration.
3. Do not use Yahoo Finance or Moneycontrol as a live-price fallback. Do not imply that public website visibility equals permission for automated real-time redistribution.
4. If no approved intraday provider is configured, support a separately labelled EOD research mode only where data is legitimately available. Live trading decision gates remain blocked.
5. Every normalized market record must include provider, source instrument/contract identifier, exchange timestamp, received timestamp, session date, timezone, state, age, and snapshot/batch ID.
6. Reject future timestamps, impossible prices, non-monotonic sequence where relevant, inconsistent session dates, stale snapshots, partial chains and cross-expiry joins.
7. Never merge CE and PE legs from different snapshots and call them a single chain.
8. Keep API keys/tokens server-side in approved secret storage. Never place secrets in HTML, JavaScript, localStorage, logs, screenshots, source maps or Git.
9. Apply timeouts, bounded retries with jitter, rate limits, circuit breaker, cache TTL and provider health status. Cached data must retain original timestamp and be labelled cached/stale.
10. No broker authentication, order placement, auto execution or financial-account access.

## 4. Contract master and option-chain schema

Use current official contract master as the source of truth when legally/technically accessible. Store raw source file checksum, retrieval time, effective date and parser version.

Validate:
- underlying symbol, instrument type, exchange, expiry, strike, CE/PE;
- lot size, tick size, quantity freeze and trading status;
- expiry actually present in contract master;
- corporate action adjustments and contract changes;
- ban/suspension status where source is available.

Option quote schema must include:
- contract key, snapshot ID, timestamp;
- LTP, bid, ask, bid quantity, ask quantity;
- traded volume, OI, change in OI;
- IV with explicit unit/convention;
- source/provider and data quality flags.

Reject crossed market (bid > ask), negative values, non-finite values, missing contract keys, duplicates and stale or mixed snapshots. Zero bid/ask may be valid only if provider semantics support it; do not blanket reject without source-specific rules.

PCR must define: OI or change-in-OI numerator/denominator, strike window, expiry, timestamp, and treatment of zero denominator. Never display a bare “PCR” without scope.

## 5. Risk and calculation specification

### 5.1 Risk budget

`riskBudget = min(capital × riskPercent / 100, configuredHardCap)`

Default capital ₹5,000; default riskPercent 2%; default configuredHardCap ₹100. If user explicitly changes risk %, show the changed cap and confirmation; never silently raise it.

For long options:
- `stopPremium = entryPremium × (1 - stopPercent/100)`
- `grossPremiumRiskPerLot = (entryPremium - stopPremium) × verifiedLotSize`
- `totalPlannedRisk = grossPremiumRiskPerLot × integerLots + knownCosts + slippageBuffer`
- `premiumCashOutlay = entryPremium × verifiedLotSize × integerLots + costs`

Use tick-size-aware rounding in the conservative direction. Unknown costs must be disclosed; do not show a falsely exact net P&L. Stop execution gaps, spreads, partial fills and liquidity can cause realized loss above planned risk.

### 5.2 Greeks and theoretical price

- Black–Scholes is a theoretical European-option model, not a quote source and not automatically identical to exchange/vendor Greeks.
- Declare time basis (365 calendar days unless provider convention differs), continuous dividend yield assumption, annualized volatility, rate convention and output units.
- Output theta per calendar day, vega per 1 IV percentage point, rho per 1 rate percentage point, delta per underlying unit, gamma per squared price unit.
- Test call/put parity, deep ITM/OTM, ATM, high volatility, low volatility, near expiry, dividend yield and zero/invalid domains.
- Near expiry, discrete dividends, American exercise and illiquid options can invalidate simple model assumptions; disclose limitations.
- Compare against independently sourced known vectors or a trusted reference implementation within a stated tolerance.

### 5.3 Strategy payoff

- Include verified lot multiplier only if contract metadata is present; otherwise clearly state “units, not exchange lots”.
- Plot expiry payoff after premium cashflows, with costs shown separately or included explicitly.
- Do not label sampled graph extrema as true maximum profit/loss unless proven analytically.
- Show break-even values and identify unbounded loss/profit cases where mathematically applicable.
- Explain that expiry payoff excludes early exit execution, IV changes, spread, fees, taxes and slippage unless modelled.

---

## 6. Architecture and code quality

Separate modules:
1. UI/state/navigation;
2. provider interface/adapters;
3. contract-master ingestion;
4. normalized domain schema;
5. data validation/freshness;
6. calculations (Greeks, PCR, VWAP, payoff);
7. signal/rules engine;
8. risk engine;
9. audit/export;
10. test fixtures.

Use explicit typed schemas (TypeScript preferred if a build system is introduced; otherwise JSDoc typedefs and runtime validators). Do not add a framework/build stack without proving its benefit against the current static HTML prototype.

No untrusted CSV field may be inserted into HTML unsanitized. Prefer DOM textContent and safe element creation over string-built innerHTML. Validate all user/provider text and URLs.

Keep UI responsive at 360px mobile, tablet and desktop. All controls must have labels, keyboard access, focus state, readable contrast and accessible status announcements. Charts need text/table alternatives.

---

## 7. Mandatory automated test matrix

Use deterministic fixtures and test-only provider mocks. Record exact commands and test output.

### Parsing and data validation
- RFC 4180 quoted commas, escaped quotes, CRLF, BOM, blank lines, malformed rows, oversized files.
- Missing/duplicate headers, invalid decimals, NaN/Infinity, wrong units, invalid CE/PE, invalid expiry/strike, negative OI/volume, crossed quotes, duplicate contracts, mixed symbol/expiry/snapshot, missing timestamp.
- Contract-master parsing, effective dates, lot/tick updates and malformed files.

### Market movers and direct click
- Same-session percentage calculation and stable sorting.
- Ties, fewer than ten valid results, duplicate symbols, missing/stale rows and partial provider responses.
- Exactly Top 10 winners/losers when at least ten valid rows exist.
- Each row opens the exact symbol detail and triggers only one symbol-specific request.
- No test fixture may be visible when production mode is active.

### Calculations
- Independent Black–Scholes reference vectors and Greeks tolerances.
- PCR numerator/denominator and zero denominator.
- VWAP from known trade fixtures.
- Tick rounding and lot risk arithmetic.
- Strategy payoff and break-even known cases, including unbounded-risk strategies.

### Risk and decision engine
- Capital ₹5,000; risk 2%; ₹100 cap.
- Premium SL 20%, 25%, 30%.
- Lot quantity multiplication; integer lot constraint; costs/slippage; unaffordable lot; risk above cap.
- Gap-risk warning; stale quotes; no valid bid/ask; contract ban; expiry mismatch.
- CALL/PUT/NO TRADE and bias-only-not-executable cases.
- Missing/conflicting inputs must never silently produce a trade.

### Security, accessibility and reliability
- XSS payloads in CSV symbol/news fields, file-size limits and unsafe URL rejection.
- No secrets in built assets/repository/logs.
- Provider timeout, 429, 5xx, malformed response, cache stale, circuit breaker and recovery.
- Keyboard-only navigation, labels, screen-reader live status, contrast and mobile viewport tests.
- Browser end-to-end tests for all primary workflows.

---

## 8. Backtest and paper-trading standards

Do not claim performance until point-in-time historical options data exists, including expired/delisted contracts and historical lot-size/contract changes.

Model:
- bid/ask and executable fill assumptions;
- spread, slippage, partial fills, latency;
- brokerage, STT, exchange charges, GST, stamp duty and other applicable costs;
- expiry, exercise/settlement, corporate actions and contract changes;
- missing quotes, circuit/ban periods and survivorship bias.

Use chronological development/validation/untouched out-of-sample periods and walk-forward validation. Prevent look-ahead, leakage and survivorship bias. Report trade count, expectancy, hit rate, profit factor, drawdown, Sharpe/Sortino, turnover, cost sensitivity and benchmark. Publish the exact dataset period and limitations.

Before any validated signal claim, define prospective paper-trading thresholds in advance (minimum sample size, maximum drawdown, execution quality, data uptime and stability). Do not tune thresholds after seeing results.

If data is unavailable: mark BACKTEST NOT RUN / NOT VALIDATED. Never invent a win rate.

---

## 9. Execution plan (complete in order)

**Phase 0 — Audit:** baseline inventory, defects, current test commands, dependency and secret scan. Commit audit report.

**Phase 1 — Offline correctness:** repair CSV parser/validation, Greeks units and parity tests, risk defaults/cap, integer lot logic, strategy payoff labels, XSS protections, audit/export and responsive/accessibility issues. This phase must be independently usable without live provider.

**Phase 2 — Provider foundation:** define adapter contracts, typed schemas, freshness model, health/timeout/cache/retry behavior, contract-master importer and fixture tests. Do not activate a live adapter without permission and credentials.

**Phase 3 — Live market movers:** only after authorized provider is configured; implement complete F&O universe, Top 10 lists, data freshness, exclusions and direct-click selected-stock workflow.

**Phase 4 — Analysis and trade gates:** option-chain snapshot validation, selected-stock evidence, CALL/PUT/NO TRADE, trade plan and risk checks.

**Phase 5 — Qualification:** out-of-sample backtest and prospective paper-trading evidence. No production trade approval before this phase passes.

At the end of each phase: run tests, record failures, update changelog, commit only coherent work. Never skip a failed phase by marking it complete.

---

## 10. Required deliverables

- Updated source code in standalone folder only.
- Unit/integration/browser test suite and exact commands.
- Architecture and data dictionary.
- Provider setup guide with placeholder environment variable names only.
- Security/dependency audit.
- Review report with before/after defect matrix.
- Test evidence: command, exit code, pass/fail counts, relevant logs.
- Changed-file list and known blockers.
- Screenshots or browser evidence for desktop and mobile where available.
- Open draft PR with explicit scope and no automatic merge.

---

## 11. Objective 10/10 scorecard

Score each category 0–10 and attach evidence. A missing provider must not be disguised as a pass.

| Category | Weight | Pass evidence |
|---|---:|---|
| Data integrity and provenance | 20% | Source/time/state validation and failure tests |
| Functional workflow | 15% | Market movers, direct click, selected-symbol analysis E2E |
| Financial calculations | 15% | Independent Greeks/PCR/VWAP/payoff parity |
| Risk controls | 15% | ₹100 default cap, stop selector, integer lots, cost/slippage |
| Reliability | 10% | Timeouts, retries, cache freshness, outage recovery |
| Security/privacy | 10% | No client secrets, XSS and dependency checks |
| UX/accessibility | 5% | Mobile, keyboard, contrast and status handling |
| Backtest/paper qualification | 10% | Reproducible OOS results and prospective paper log |

**Hard gates:** Any fabricated market datum, live label on stale/EOD data, secret exposure, invalid lot sizing, trade output with failed validation, or unverified performance claim fails the release regardless of numeric score.

**Status labels:**
- `10/10 QUALIFIED`: all weighted categories ≥9, all hard gates pass, and authorized live data + independent validation + prospective paper qualification are evidenced.
- `ENGINEERING 10/10 — DATA BLOCKED`: offline engineering categories pass but authorized live feed or historical data is unavailable. This is not a live-trading-ready product.
- `PARTIAL`: any required phase or test remains incomplete.
- `FAILED`: hard gate violated.

Never claim the application is 10/10 just because this prompt or documentation was committed.
