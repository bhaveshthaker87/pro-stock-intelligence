// Pure, deterministic domain helpers for the PRO OPTIONS V3 browser workspace.
export function parseCsvRecords(input) {
  if (typeof input !== "string") throw new TypeError("CSV input must be text");
  if (input.length > 5_000_000) throw new Error("CSV exceeds the 5 MB safety limit");
  const text = input.replace(/^\\uFEFF/, "");
  const rows = []; let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += ch;
    } else if (ch === '"' && field === "") quoted = true;
    else if (ch === ",") { row.push(field.trim()); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field.trim()); field = "";
      if (row.some(v => v !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  if (quoted) throw new Error("CSV contains an unterminated quoted field");
  row.push(field.trim());
  if (row.some(v => v !== "")) rows.push(row);
  if (!rows.length) throw new Error("CSV is empty");
  const width = rows[0].length;
  if (rows.some(r => r.length !== width)) throw new Error("CSV rows have inconsistent column counts");
  return rows;
}

export function validateOptionChain(rows) {
  const errors = [], duplicates = [], seen = new Set();
  let crossedMarkets = 0;
  rows.forEach((x, i) => {
    const n = i + 1;
    if (!x.expiry || !/^\\d{4}-\\d{2}-\\d{2}$/.test(x.expiry)) errors.push(`Row ${n}: expiry must be YYYY-MM-DD`);
    if (!(Number.isFinite(x.strike) && x.strike > 0)) errors.push(`Row ${n}: strike must be positive and finite`);
    if (!["CE", "PE"].includes(x.type)) errors.push(`Row ${n}: type must be CE or PE`);
    if (!(Number.isFinite(x.ltp) && x.ltp >= 0)) errors.push(`Row ${n}: LTP must be finite and non-negative`);
    for (const k of ["bid", "ask", "oi", "volume", "iv"]) {
      if (x[k] !== null && x[k] !== undefined && !Number.isFinite(x[k])) errors.push(`Row ${n}: ${k} must be finite when supplied`);
    }
    if (x.bid != null && x.ask != null && x.bid > x.ask) crossedMarkets++;
    const key = [x.symbol, x.expiry, x.strike, x.type].join("|");
    if (seen.has(key)) duplicates.push(key);
    seen.add(key);
  });
  return { errors, duplicates, crossedMarkets, valid: errors.length === 0 && duplicates.length === 0 && crossedMarkets === 0 };
}

export function calculatePremiumRisk({capital, riskPercent=2, entryPremium, stopPercent=25, lotSize, lots=1, costs=0, hardCap=100}) {
  const values = [capital, riskPercent, entryPremium, stopPercent, lotSize, lots, costs, hardCap];
  if (!values.every(Number.isFinite) || capital <= 0 || riskPercent <= 0 || riskPercent > 2 ||
      entryPremium <= 0 || ![20,25,30].includes(stopPercent) || !Number.isInteger(lotSize) || lotSize <= 0 ||
      !Number.isInteger(lots) || lots <= 0 || costs < 0 || hardCap <= 0) {
    throw new RangeError("Invalid risk inputs; enforce positive values, integer lots and a maximum 2% risk setting.");
  }
  const stopPremium = entryPremium * (1 - stopPercent / 100);
  const unit = entryPremium - stopPremium;
  const budget = Math.min(capital * riskPercent / 100, hardCap);
  const perLot = unit * lotSize;
  const total = perLot * lots + costs;
  const maxLots = perLot > 0 ? Math.max(0, Math.floor((budget - costs) / perLot)) : 0;
  return { stopPremium, unit, budget, perLot, total, ratio: total / capital * 100, maxLots,
    withinBudget: total <= budget, capitalBuffer: capital - total };
}
