import test from "node:test";
import assert from "node:assert/strict";
import { parseCsvRecords, validateOptionChain, calculatePremiumRisk } from "../options-core.js";

test("RFC 4180 quoted commas and escaped quotes parse correctly", () => {
  assert.deepEqual(parseCsvRecords('symbol,note\r\nNIFTY,"text, with comma"\r\nBANKNIFTY,"say ""hello"""'), [
    ["symbol","note"], ["NIFTY","text, with comma"], ["BANKNIFTY",'say "hello"']
  ]);
});
test("CSV rejects unterminated quotes and inconsistent widths", () => {
  assert.throws(() => parseCsvRecords('a,b\n1,"oops'), /unterminated/);
  assert.throws(() => parseCsvRecords('a,b\n1'), /inconsistent/);
});
test("chain validation flags duplicates, crossed markets and malformed fields", () => {
  const row = {symbol:"NIFTY",expiry:"2026-12-31",strike:25000,type:"CE",ltp:100,bid:102,ask:101,oi:2,volume:3,iv:12};
  const result = validateOptionChain([row,{...row}]);
  assert.equal(result.crossedMarkets,2);
  assert.equal(result.duplicates.length,1);
  assert.equal(result.valid,false);
});
test("₹5,000 capital at 2% has a ₹100 hard risk cap", () => {
  const r=calculatePremiumRisk({capital:5000,riskPercent:2,entryPremium:100,stopPercent:25,lotSize:10,lots:1,costs:0});
  assert.equal(r.budget,100);
  assert.equal(r.stopPremium,75);
  assert.equal(r.perLot,250);
  assert.equal(r.withinBudget,false);
  assert.equal(r.maxLots,0);
});
test("risk engine rejects risk above 2% and fractional lots", () => {
  assert.throws(() => calculatePremiumRisk({capital:5000,riskPercent:3,entryPremium:100,stopPercent:25,lotSize:10,lots:1}));
  assert.throws(() => calculatePremiumRisk({capital:5000,riskPercent:2,entryPremium:100,stopPercent:25,lotSize:10,lots:1.5}));
});
