# PRO OPTIONS V3 — 10/10 Engineering & Product Implementation Prompt

## Mission

Upgrade `options-intelligence-dashboard/` into a reliable, standalone NSE F&O research and decision-support dashboard. This is a web dashboard only. Do not modify Android source, Gradle files, WebView assets, Android navigation, or Android release workflows.

A 10/10 score is an acceptance outcome, not a target label. Never claim 10/10, live readiness, accuracy, or profitability unless the evidence gates in this document pass.

## Non-negotiable data integrity

1. Never fabricate, infer, interpolate, or silently reuse market prices, option quotes, OI, IV, Greeks, volume, expiry, lot size, news, or timestamps.
2. Every displayed market datum must carry: source/provider, exchange timestamp, received timestamp, session date, data state (`LIVE`, `DELAYED`, `EOD`, `STALE`, `UNAVAILABLE`), and age.
3. If market is closed, show the last completed session and its date. Do not label EOD values as live.
4. Do not fall back to Yahoo Finance or Moneycontrol for live prices. Do not scrape authenticated/private services, bypass access controls, rotate identities, or evade rate limits.
5. Use official NSE public resources only within their permitted access terms, or an authorized/licensed provider. If the available public NSE website does not provide a reliable/authorized real-time endpoint, show live feed as unavailable and keep trade approval blocked.
6. Provider credentials and tokens must stay server-side. No secrets in HTML, JavaScript, local storage, source maps, logs, or Git history.
7. Imported CSV/manual data must be labelled user-supplied and unverified until its provenance is independently validated.
8. No broker login, order placement, or automated execution. Research/paper mode only.

## User workflow — mandatory

### A. Live market dashboard

- On each dashboard refresh, retrieve the current NSE F&O eligible universe from the latest official contract master; never rely on a hard-coded stock list.
- Retrieve the latest market snapshot for eligible F&O underlyings.
- Calculate and display Top 10 Gainers and Top 10 Losers, each with symbol, company name, CMP, absolute change, percentage change, volume, relative-volume/volume-spike measure (only when its baseline is available), source, timestamp, and data state.
- Sort by percentage change using the same session and comparable timestamps. Exclude invalid/stale/incomplete rows and disclose the number excluded.
- Include refresh timestamp, market-session state, and a visible stale-data warning.
- Add retry, timeout, rate-limit handling, caching with explicit age, and provider health status. Do not disguise cached data as live.

### B. Direct-click selection

- Every Gainer and Loser row must be a real accessible button/link, keyboard-operable and touch-friendly.
- Clicking a row must select that exact symbol and immediately open/run that symbol's analysis without asking the user to retype it and without rerunning the entire market scan.
- Preserve user preferences: capital default ₹5,000, selected premium stop-loss 20/25/30%, and style Intraday or 1–3 Days.
- Include searchable symbol selection as a fallback, populated from the same current contract master.
- If a symbol is no longer F&O-eligible or has no active contract, explain this and block option trade analysis.

### C. Contract and option-chain verification

Before any signal, verify the active underlying/contract from the latest official contract master:
- symbol, instrument type, expiry, strike, CE/PE, lot size, tick size, freeze quantity, trading status and applicable corporate-action adjustments.
- Validate the selected expiry against actual available contracts, not a formula or hard-coded Tuesday date.
- Fetch same-snapshot CE and PE quotes: LTP, bid, ask, bid/ask quantities, volume, OI, change in OI, IV and exchange/provider timestamp.
- Compute PCR only from a clearly defined comparable set (state whether total OI or OI change, strike range, expiry and timestamp).
- Compute or retrieve Greeks with model assumptions stated (spot, strike, time to expiry, rate, dividend, IV, model); test parity against independent known vectors/provider values.
- Reject crossed markets, zero/invalid quotes, stale legs, mismatched expiries, missing lot sizes, bad timestamps and abnormally wide spreads. Do not merge different timestamps as if they were one snapshot.

### D. Selected-stock analysis

Evaluate and show concise evidence for:
- underlying price action and intraday VWAP (only with valid intraday trades/interval data);
- volume versus a clearly defined historical baseline;
- futures price, basis, futures volume and OI change/build-up/unwinding;
- option-chain OI concentration, OI change, PCR, IV and Greeks;
- bid/ask spread, quote depth, option volume and liquidity;
- sector/index context;
- recent company-specific news and corporate actions with publication time and source.

Distinguish observation from interpretation. A falling underlying plus rising futures OI may indicate short build-up, but must not be treated as proof without checking price/contract alignment and data timestamps.

### E. Directional decision

Return exactly one primary outcome:
- `CALL BIAS`: evidence favors upside;
- `PUT BIAS`: evidence favors downside;
- `NO TRADE`: data quality, liquidity, risk, conflicting evidence or entry confirmation is inadequate.

A directional bias is not an instruction to buy. Explain the meaning in simple Gujarati and give 2–3 strongest evidence points plus one invalidation condition. Never force a CALL/PUT merely because the user requests a direction.

Use a documented, testable scoring model with versioned weights and explicit missing-data handling. Do not turn missing values into neutral/zero scores without disclosure. Avoid false precision and uncalibrated probability percentages.

### F. Trade plan and risk engine

Inputs:
- capital default ₹5,000;
- option premium stop-loss selector 20%, 25%, 30%;
- style Intraday or 1–3 Days;
- nearest/next monthly expiry preference, resolved from actual contracts.

For a long option:
- stop premium = entry premium × (1 − selected SL%);
- planned premium loss per lot = (entry premium − stop premium) × verified lot size;
- add estimated brokerage, taxes, exchange charges and slippage buffer where known;
- premium cash outlay = entry premium × lot size × lots + costs;
- require cash outlay within capital;
- display risk in rupees and as a percentage of capital.
- Do not describe a 20–30% premium stop as a guaranteed maximum loss: gaps, illiquidity, rejected/partial fills and slippage can exceed it.
- If one lot is unaffordable or planned loss exceeds the user's configured risk budget, show no executable trade. Never silently reduce lot size below the exchange lot.
- Entry must be a trigger (for example, confirmation beyond a defined price/VWAP/OR level), not a made-up current premium.
- SL and target must be grounded in verified quotes and a disclosed method. Include risk/reward after estimated costs.
- For 1–3 day holding, include overnight gap risk and expiry/theta considerations.

### G. Concise Gujarati output

The selected stock report should fit a short screen:
1. Symbol, CMP and change with timestamp/data state.
2. One large verdict: CALL BIAS / PUT BIAS / NO TRADE.
3. Plain-language meaning (e.g. PUT BIAS = share price is more likely to fall than rise, based on current evidence).
4. Strike/expiry/lot only when verified.
5. Entry trigger, premium SL, target, quantity, estimated rupee risk/reward only when all gates pass.
6. 2–3 reasons, one invalidation level, data source/time.
7. Explicit note when bias exists but trade is not executable.

### H. Auditability

- Store a local/server-side audit record of each analysis: selected symbol, contract identity, exact input snapshot IDs/timestamps, provider/source, model version, decision reasons, calculations and data-quality failures.
- Allow CSV/JSON export of analysis and market-movers table.
- Keep audit data privacy-safe; do not store account credentials or personal broker data.

## Architecture requirements

- Keep UI, provider adapters, normalization/validation, calculations, signal engine, risk engine and audit/export as separate modules.
- Define a typed normalized schema for quote, futures, option contract, option quote, market mover, news item and data-quality status.
- Implement provider interface + health check. Do not hardwire a provider-specific response into UI.
- Use server-side adapter/proxy for any authorized credentials. Browser talks only to the app backend.
- Use official NSE contract master as source of truth for eligibility/lot/expiry where legally and technically accessible.
- If only EOD/public data is available, provide a clearly labelled EOD research mode, not fake real-time mode.
- Add deterministic mock fixtures only for automated tests; fixtures must be visibly test-only and must never appear as market data in production UI.

## Required automated tests

1. Contract-master parsing: eligible/ineligible symbols, expiry, lot size, tick size, corporate actions and malformed rows.
2. Market movers: correct sorting, top 10 selection, duplicate removal, missing/stale quote exclusion, timestamp comparability.
3. Direct-click: each row selects correct symbol and invokes only that symbol's analysis; no full scan rerun.
4. Quote validation: stale timestamps, crossed markets, missing bid/ask, invalid IV/OI, mismatched expiries and provider timeouts.
5. PCR/OI calculations against independently computed fixtures.
6. Greeks parity tests (call/put, ATM/ITM/OTM, near expiry, high IV, dividends) with documented tolerances.
7. Risk tests: 20/25/30% stop, lot multiplication, costs, slippage, capital affordability, rounding, gap-risk warnings and zero-lot rejection.
8. Signal tests: CALL/PUT/NO TRADE cases, conflicting evidence, missing data and invalidation.
9. Security tests: no secrets in client bundle, logs or repository; CORS/input validation/rate limits.
10. Accessibility/responsive tests: keyboard, screen-reader labels, mobile layout, loading/error/empty states.
11. End-to-end tests using test fixtures and provider contract tests.
12. No test may use synthetic fixtures to claim market accuracy or strategy profitability.

## Backtesting and qualification

- Do not claim win rate or profitability without point-in-time historical option data including contracts that expired/delisted.
- Model bid/ask fills, spread, slippage, brokerage, taxes, lot-size changes, corporate actions, expiry, partial fills and missing quotes.
- Use chronological train/validation/untouched out-of-sample partitions and walk-forward validation; prevent look-ahead and survivorship bias.
- Report trade count, expectancy, hit rate, profit factor, drawdown, Sharpe/Sortino, turnover, cost sensitivity and benchmark comparison.
- Require a prospective paper-trading period and predeclared pass thresholds before calling the signal engine validated.
- If historical dataset/provider is unavailable, clearly mark backtesting as NOT VALIDATED.

## Delivery and release gates

1. Inspect the existing standalone dashboard and preserve working features.
2. Implement in a dedicated feature branch/PR. Do not modify Android app files.
3. Add architecture notes, provider setup instructions, environment variable template with placeholders only, data dictionary and runbook.
4. Run formatter/linter, unit tests, integration tests, accessibility checks and browser end-to-end tests.
5. Run dependency/security checks and verify no secrets were committed.
6. Provide exact test commands, results, changed-file list and known blockers.
7. Deploy only after authorized provider configuration and security review. Never commit real credentials.
8. Keep the PR open for review; do not merge or deploy automatically.

## Acceptance criteria for 10/10

A category passes only with reproducible evidence:
- Live data: actual authorized source, exchange timestamps, freshness monitoring and provider outage behavior.
- Market movers: correct top 10 verified against same-session source data.
- Direct click: all 20 rows pass automated end-to-end tests.
- Contract/option chain: verified current contract master and quote consistency.
- Calculations: independent parity tests pass.
- Risk: lot-wise premium stop, costs and capital checks pass.
- Reliability/security/accessibility: all required automated gates pass.
- Backtest: out-of-sample and walk-forward results available, or clearly withheld from the overall validated-performance claim.
- Paper trading: predeclared prospective qualification thresholds met.

If an authorized real-time data source, historical options dataset, or credentials are not available, implement all safe components, document the blocker, keep the affected capability disabled, and report the project as PARTIALLY COMPLETE — NOT 10/10. Do not invent a substitute or claim success.
