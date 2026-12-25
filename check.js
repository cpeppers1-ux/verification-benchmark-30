"use strict";
const assert = require("node:assert/strict");
const run = require("./experiment.js");
// Historical targets from the December 2026 report, separate from scoring code.
// Each tuple is [case, incorrect outputs out of 101, rejection flags for A-D].
const expected = [
  ["F1", 0, "0000"],
  ["F2", 0, "0000"],
  ["F3", 97, "0111"],
  ["F4", 3, "0111"],
  ["F5", 88, "0011"],
  ["F6", 1, "0000"],
  ["S1", 0, "0000"],
  ["S2", 0, "0000"],
  ["S3", 1, "0111"],
  ["S4", 1, "0111"],
  ["S5", 25, "0011"],
  ["S6", 10, "0000"],
  ["P1", 0, "0000"],
  ["P2", 0, "0000"],
  ["P3", 84, "0111"],
  ["P4", 17, "0111"],
  ["P5", 88, "0011"],
  ["P6", 16, "0000"],
  ["D1", 0, "0000"],
  ["D2", 0, "0000"],
  ["D3", 50, "0111"],
  ["D4", 5, "0111"],
  ["D5", 5, "0001"],
  ["D6", 6, "0011"],
  ["O1", 0, "0000"],
  ["O2", 0, "0000"],
  ["O3", 60, "0111"],
  ["O4", 60, "0111"],
  ["O5", 52, "0011"],
  ["O6", 10, "0000"]
];
const result=run();
assert.deepEqual(result,run());
assert.deepEqual(result.rows.map(r=>[r.id,r.wrong,r.reject.slice(0,4).map(Number).join("")]),expected);
assert.deepEqual(result.totals.map(m=>[m.caught,m.blocked]),[0,10,15,16,15,20].map(n=>[n,0]));
assert.deepEqual(result.rows.filter(r=>r.wrong&&!r.reject[3]).map(r=>[r.id,...r.first]),
  [["F6",10,15,0],["S6",10,8,0],["P6",5,1,0],["O6",50,1100,1050]]);
for (const r of result.rows) {
  assert.equal(r.reject[4],r.reject[2]);
  assert.equal(r.reject[5],r.wrong>0);
}
for (const p of Object.values(result.probes)) {
  assert.equal(p.examples.length,6);
  assert.equal(p.extra.length,2);
  assert.equal(new Set([...p.examples,...p.extra]).size,8);
}
assert.deepEqual(result.probes.D.added,[17]);
assert.deepEqual(result.probes.D.filtered,[]);
assert.ok(run(text=>text+" ").rows.every(r=>r.reject[0]));
assert.equal(result.rows.filter(r=>r.fixedRejected&&r.wrong).length,20);
assert.equal(result.rows.filter(r=>r.fixedRejected&&!r.wrong).length,5);
console.log("PASS | 30 case counts, 120 original verdicts, repeatability, overlap removal, exhaustive and text controls");
