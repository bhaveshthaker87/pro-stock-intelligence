# PRO OPTIONS V3 — Autonomous Engineering Execution Order (Expert / Production Standard)

## Mission
Implement and qualify the standalone PRO OPTIONS V3 dashboard in this repository. Do not stop after writing plans, reviewing code, or updating documentation. Modify the actual application, add deterministic tests, run them in CI, inspect failures, fix them, and publish evidence. Work only inside `options-intelligence-dashboard/` plus a narrowly scoped test workflow under `.github/workflows/`. Do not change the Android application or its build pipeline.

## Non-negotiable operating rules
1. Inspect the complete current branch, existing source, tests, workflows and recent commits before every implementation phase.
2. Work in small, reviewable commits. Never overwrite unreviewed user changes.
3. Do not claim a test passed unless its exact command and successful exit code are recorded.
4. Never fabricate live CMP, option-chain values, OI, IV, expiry, lot size, movers, Greeks, news, backtest results or win rates.
5. Never use Yahoo Finance or Moneycontrol as a live-price fallback. Do not scrape NSE authenticated pages, bypass 403/anti-bot controls, spoof sessions, rotate IPs or defeat rate limits.
6. A publicly visible NSE webpage does not itself grant API, caching, redistribution or automated-use rights. Live mode requires an explicitly authorized provider and credentials held server-side.
7. Without an authorized provider, keep live signals and trade approval blocked. Clearly label manual imports, synthetic fixtures, EOD and cached data.
8. Do not add broker login, order placement or automated execution.
9. Never mark the whole product 10/10 merely because documentation or a partial test suite passes.

## User's fixed risk specification
- Default capital: ₹5,000.
- Default maximum planned account risk: 2%, with a hard rupee cap of ₹100.
- Premium stop selector: exactly 20%, 25%, 30%.
- For long options: stop premium = entry premium × (1 − stop percentage).
- Planned gross premium risk per lot = (entry premium − stop premium) × current verified lot size.
- Total planned risk = per-lot risk × integer lots + known costs + slippage buffer.
- Maximum lots must be an integer and must never exceed available budget.
- Reject unverified lot size, fractional lots, non-positive premium, risk above cap, and unknown required inputs.
- Explain that gaps, spread, liquidity, partial fills and slippage can make realized loss exceed planned risk. Do not represent a stop order as a guaranteed loss ceiling.
- User may explicitly choose a lower risk percentage; never silently raise the 2% hard maximum or ₹100 cap.

## Required implementation phases

### Phase 1 — Offline correctness (implement now)
- Replace naive comma-split CSV parsing with an RFC 4180-compatible parser: quoted commas, escaped quotes, CRLF, BOM, blank rows, malformed quotes, inconsistent row widths and file-size cap.
- Validate duplicate headers/contracts, symbol, expiry format, strike, CE/PE, finite non-negative quotes, bid/ask consistency and numeric fields.
- Do not mark CSV data authenticated. Display imported source as unverified and block trade approval without verified provenance.
- Implement the risk specification above in reusable pure functions and test boundary cases.
- Ensure all imported values are rendered safely; prefer textContent and DOM construction, or prove complete escaping for every dynamic field.
- Correct payoff language: sampled chart extrema must be called “within plotted range”; mathematically unbounded loss/profit must be identified analytically or explicitly left unknown.
- Make charts responsive/high-DPI and provide a table/text alternative.
- Add keyboard navigation, accessible labels, focus states and visible validation errors.
- Preserve the current standalone browser workflow unless a build system is demonstrably necessary.

### Phase 2 — Provider foundation
- Define typed provider contracts and normalized schemas for instruments, contracts, quotes, option-chain snapshots and movers.
- Require provider ID, instrument/contract key, exchange timestamp, received timestamp, timezone, session date, snapshot ID, data state, data age and quality flags.
- Implement bounded timeout/retry, 429/5xx handling, cache TTL, stale-state propagation and circuit breaker.
- Add contract-master import with source checksum, retrieval time, effective date, parser version, lot size, tick size and quantity freeze.
- Do not configure a real provider until authorization, permitted use and secret storage are established.

### Phase 3 — F&O market movers and selected-stock analysis
- Use the complete current NSE F&O eligible universe from a verified contract master; do not hard-code a partial watchlist.
- Show exactly Top 10 gainers and Top 10 losers only when at least 10 valid same-session records exist. Otherwise show the available count and explain why.
- Every row must display symbol, CMP, absolute change, percentage change, source, exchange timestamp and freshness.
- Clicking a mover must open analysis for that exact symbol and request only its selected-symbol data.
- No demo fixtures or stale quotes may appear as live.
- If no authorized live provider exists, show an explicit blocked state and offer clearly labelled import/EOD research instead.

### Phase 4 — Evidence-based analysis and trade gates
- Compute PCR only with explicit expiry, strike window, OI/change-in-OI scope and timestamp.
- Declare Greeks model, units, time basis, IV/rate conventions and theoretical status.
- Require same-snapshot CE/PE data; reject mixed snapshots.
- Evaluate VWAP, volume baseline, futures basis/OI, option OI/change, IV, bid/ask liquidity, sector/index context and timestamped news only when valid evidence exists.
- Verdict must be CALL BIAS, PUT BIAS or NO TRADE. Explain evidence for and against each direction.
- Separate directional bias from executable trade plan. Any failed freshness, contract, liquidity, risk or source gate means NO TRADE / BIAS ONLY — NOT EXECUTABLE.
- Never invent confidence percentages or probabilities.

### Phase 5 — Backtest and paper qualification
- Require point-in-time options data including expired/delisted contracts and historical contract/lot-size changes.
- Model bid/ask fills, spreads, slippage, partial fills, latency, brokerage, STT, exchange charges, GST, stamp duty, expiry/settlement and missing data.
- Use chronological development/validation/untouched out-of-sample windows and walk-forward testing.
- Report sample size, expectancy, hit rate, profit factor, drawdown, Sharpe/Sortino, turnover, costs and sensitivity.
- No backtest claim until reproducible test output and data provenance are attached.
- Define prospective paper-trading gates before observing results. Do not tune them after seeing performance.

## Mandatory CI and evidence
- Add a separate CI workflow for `options-intelligence-dashboard/tests/` using a supported Node LTS runtime and built-in `node:test`; do not couple dashboard tests to the Android APK workflow.
- Include unit tests for CSV parser, chain validation, risk sizing, Black–Scholes reference vectors, PCR, payoff/break-even and stale/missing provider data.
- Add browser end-to-end tests for all primary user flows when a suitable browser test runner is available.
- Test XSS payloads, file-size limits, malformed provider responses, keyboard-only use and 360px mobile layout.
- Every CI run must report exact test count and exit status. Fix failures rather than weakening assertions.
- Run a security/dependency/secrets scan. Do not commit credentials or real account data.

## Release gates and score
Score each category 0–10 with evidence:
- Data integrity/provenance 20%
- Functional workflow 15%
- Financial calculations 15%
- Risk controls 15%
- Reliability 10%
- Security/privacy 10%
- UX/accessibility 5%
- Backtest/paper qualification 10%

Hard fail: fabricated data; stale data labelled live; secret exposure; invalid lot sizing; executable signal with failed validation; unverified performance claims.

Use only these truthful status labels:
- `10/10 QUALIFIED`: all categories ≥9, all hard gates pass, authorized live data, independent validation and prospective paper qualification evidenced.
- `ENGINEERING 10/10 — DATA BLOCKED`: offline engineering tests pass but authorized live/historical data is unavailable. Not live-trading-ready.
- `PARTIAL`: any phase/test remains incomplete.
- `FAILED`: a hard gate is violated.

## Required delivery after each phase
1. List changed files and why.
2. Provide exact test commands, pass/fail counts and CI links.
3. Record known limitations and blockers.
4. Update the review report with evidence only.
5. Keep PR #60 open and draft. Never merge, deploy, or enable live trading without explicit user authorization.
