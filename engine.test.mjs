import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, example } from "./engine.mjs";

test("A ten-minute change exactly fills the booking", () => {
  const input = structuredClone(example);
  const r = analyze(input);
  assert.equal(r.sessions[0].changeMin, 10);
  assert.equal(r.sessions[0].elapsedMin, 90);
  assert.equal(r.sessions[1].priority, 18);
  assert.equal(r.decisions[2].status, "Incompatible");
  assert.equal(r.decisions[3].extended, true);
});

test("One format never pays setup cost", () => {
  const input = structuredClone(example);
  input.settings[0].formats = "Cassette";
  const r = analyze(input);
  assert.equal(r.sessions[0].elapsedMin, 55);
  assert.equal(r.sessions[0].changeMin, 0);
});

test("Prefer the shorter of equal scores", () => {
  const input = structuredClone(example);
  input.tapes[1].priority = 3;
  assert.equal(analyze(input).sessions[0].elapsedMin, 55);
});

test("Too large a session must be split", () => {
  const input = structuredClone(example);
  input.settings[0].extraMin = 640;
  assert.throws(() => analyze(input), /720/);
});

test("Displaced tapes and tapes longer than the whole session are distinct", () => {
  const x = structuredClone(example);
  x.tapes.push({ tape: "Long", format: "Cassette", minutes: 106, priority: 1 });
  x.tapes.push({ tape: "Rare", format: "Cassette", minutes: 105, priority: 1 });
  const y = analyze(x).decisions;
  assert.equal(y[4].status, "Too long even alone");
  assert.equal(y[5].status, "Deferred");
  assert.equal(y[5].fitsBookedAlone, false);
  assert.equal(y[5].fitsExtendedAlone, true);
});

test("The last minute changes the booking and the full extension earns another transfer", () => {
  const r = analyze(example).budgets;
  const t = r.find((t) => t.fromMin === 55);
  assert.deepEqual(
    [t.throughMin, t.order, t.addNext, t.dropNext, t.priorityGain],
    [89, "Market → Ferry", "Wedding", "Ferry", 4],
  );
  assert.equal(r.find((x) => x.booked).nextImprovementMin, 105);
  assert.equal(r.at(-1).priority, 18);
});
test("No compatible deck leaves a single interval from zero", () => {
  const x = structuredClone(example);
  x.settings[0].formats = "Other";
  const r = analyze(x).budgets;
  assert.equal(r.length, 1);
  assert.deepEqual([r[0].fromMin, r[0].throughMin, r[0].priority, r[0].nextImprovementMin], [0, 105, 0, ""]);
});
test("Every minute agrees with brute force including format changes and zero reserve", () => {
  const x = structuredClone(example);
  x.settings[0].formats += " | DAT";
  for (const switchMin of [0, 10, 40]) {
    x.settings[0].switchMin = switchMin;
    const r = analyze(x).budgets;
    for (let m = 0; m <= 105; m++) {
      let best = 0;
      for (let bits = 0; bits < 16; bits++) {
        const chosen = x.tapes.filter((_, i) => bits & (1 << i));
        const elapsed =
          chosen.reduce((n, t) => n + t.minutes, 0) +
          Math.max(0, new Set(chosen.map((t) => t.format)).size - 1) * switchMin;
        if (elapsed <= m)
          best = Math.max(
            best,
            chosen.reduce((n, t) => n + t.priority, 0),
          );
      }
      assert.deepEqual(
        r.filter((t) => t.fromMin <= m && t.throughMin >= m).map((t) => t.priority),
        [best],
      );
    }
  }
});

test("Exchanges keep complete input row references for arrow labels and abbreviated names", () => {
  const x = structuredClone(example);
  x.tapes[1].tape = "A → B";
  x.tapes[3].tape = "F".repeat(2200);
  const b = analyze(x).budgets;
  const edge = b.find((r) => r.fromMin === 55);
  assert.deepEqual([edge.addNext, edge.addNextRows, edge.dropNextRows], ["A → B", "2", "4"]);
  assert.match(edge.dropNext, /see tape rows/);
  const ids = (s) => s.split(" | ").filter(Boolean);
  for (const [i, row] of b.entries()) {
    const changed = new Set(ids(row.tapeRows));
    for (const id of ids(row.dropNextRows)) changed.delete(id);
    for (const id of ids(row.addNextRows)) changed.add(id);
    if (b[i + 1]) assert.deepEqual(changed, new Set(ids(b[i + 1].tapeRows)));
  }
  assert.equal(b.at(-1).addNextRows, "");
});
