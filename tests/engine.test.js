const { test } = require("node:test");
const assert = require("node:assert/strict");
const { sample, classify, audit, downstream } = require("../engine.mjs");
for (let [s, t, side] of [
  ["We paid a deposit", 2, 0],
  ["I cancelled after one week", 4, 1],
  ["No one signed up", 3, 1],
  ["Pricing is too expensive", 2, 1],
  ["the prototype saved hours", 1, 0],
  ["I would not buy it", 2, 1],
  ["adelaide foobar", 6, 2],
  ["weekly return rate was zero", 4, 1],
  ["10 signed up", 3, 0],
  ["No budget for subscription", 2, 1],
  ["Users would pay 5 dollars", 2, 0],
  ["I love this app", 1, 0],
])
  test(s, () => assert.deepEqual(classify(s), { text: s, t, side }));
test("pricing audit and reversible exclusion", () => {
  const notes = structuredClone(sample.notes);
  assert.deepEqual(audit(notes, 2), {
    state: "At risk",
    counts: [1, 2, 0],
    total: 3,
  });
  notes[0].side = 3;
  assert.equal(audit(notes, 2).total, 2);
  notes[1].side = 3;
  notes[2].side = 3;
  assert.equal(audit(notes, 2).state, "Unproven");
});
test("propagate without double counting", () => {
  assert.deepEqual(downstream(2), [5]);
  assert.deepEqual(downstream(0), [1, 2, 4, 5]);
  assert.deepEqual(downstream(5), []);
});
test("contradictory evidence stays visible", () => {
  let notes = [0, 0, 1].map((side) => ({ side, t: 0 }));
  assert.equal(audit(notes, 0).state, "Mixed");
  assert.equal(audit(notes.slice(0, 2), 0).state, "Supported");
});
