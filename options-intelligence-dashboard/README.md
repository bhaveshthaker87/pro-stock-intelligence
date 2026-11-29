# Options Intelligence — Independent Dashboard

This directory is a standalone browser dashboard. It is separate from the PRO STOCK INTELLIGENCE Android application: it does not modify, import, embed, or depend on Android app code.

## Run
Because the dashboard now uses ES modules, serve this directory over HTTP (do not open the file directly): run `python -m http.server 8000` here, then open `http://localhost:8000`.

## Included
- Independent overview and data-validation workspaces
- CSV option-chain import and structural validation (imported rows are not authenticated)
- Black–Scholes theoretical price and Greeks calculator
- Multi-leg option strategy builder with expiry payoff chart
- Position risk-budget calculator
- Historical options backtesting requirements and validation protocol
- Local audit log and CSV export

## PRO OPTIONS V3 implementation specification

- [Autonomous expert execution prompt](./PRO_OPTIONS_V3_AUTONOMOUS_EXECUTION_PROMPT.md)
- [Expert v2 implementation specification](./PRO_OPTIONS_V3_10_OF_10_IMPLEMENTATION_PROMPT.md)
- [Source review report](./PRO_OPTIONS_V3_REVIEW_REPORT_2026-11-29.md)

### Run core tests
Run `npm test` from this directory (Node.js 22+). The suite covers CSV parsing, option-chain validation and premium-risk arithmetic.

See [PRO_OPTIONS_V3_10_OF_10_IMPLEMENTATION_PROMPT.md](./PRO_OPTIONS_V3_10_OF_10_IMPLEMENTATION_PROMPT.md) for the expert v2 implementation contract, defect remediation, risk rules, test matrix and staged release gates. See [PRO_OPTIONS_V3_REVIEW_REPORT_2026-11-29.md](./PRO_OPTIONS_V3_REVIEW_REPORT_2026-11-29.md) for the evidence-based source review and current blockers.

## Data and safety boundaries
- No live NSE/broker API is connected in this prototype.
- Example chain rows are synthetic and clearly labelled.
- Imported CSV data is not certified as exchange-originated.
- No broker login, order placement, or automated execution is implemented.
- No historical backtest performance is claimed.
- Provider credentials must be held server-side when an authorized feed is later integrated; never place API secrets in browser JavaScript.

## Production work still required
1. Confirm authorized provider and permitted usage.
2. Build a server-side adapter for timestamped underlying quotes, option chain, contract master and historical options.
3. Validate source timestamps, contract identity, bid/ask, IV, OI and volume.
4. Add independent Greeks parity tests.
5. Implement point-in-time historical backtests with realistic spreads, slippage, costs, expiry and lot-size changes.
6. Add walk-forward and untouched out-of-sample validation.
7. Establish prospective paper-trading thresholds before any live decision workflow.
