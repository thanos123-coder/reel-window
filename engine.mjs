export const example = {
  tapes: [
    {
      tape: "Market",
      format: "Cassette",
      minutes: 40,
      priority: 8,
    },
    {
      tape: "Wedding",
      format: "Open reel",
      minutes: 40,
      priority: 7,
    },
    {
      tape: "Studio",
      format: "DAT",
      minutes: 12,
      priority: 10,
    },
    {
      tape: "Ferry",
      format: "Cassette",
      minutes: 15,
      priority: 3,
    },
  ],
  settings: [
    {
      formats: "Cassette | Open reel",
      minutes: 90,
      switchMin: 10,
      extraMin: 15,
    },
  ],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function ids(rows, key) {
  const map = new Map();
  for (const row of rows) {
    fields(row, key);
    check(!map.has(row[key]), "Duplicate " + key + " " + row[key]);
    map.set(row[key], row);
  }
  return map;
}

function whole(value, label, min = 0, max = 1e12) {
  check(
    Number.isSafeInteger(value) && value >= min && value <= max,
    label + " must be a whole number between " + min + " and " + max,
  );
}

function list(text) {
  if (!text.trim()) return [];
  const parts = text.split("|").map((x) => x.trim());
  check(parts.every(Boolean), "Empty item in pipe-separated list");
  return parts;
}

function setting(rows) {
  check(rows.length === 1, "Provide one settings row");
  return rows[0];
}

function fields(row, names) {
  for (const key of names.split(" ")) check(row[key].trim().length > 0, "Enter a nonblank " + key);
}

// For a given format and duration, keep only the highest scoring subset.
function options(tapes, limit) {
  const best = Array(limit + 1);
  best[0] = { minutes: 0, points: 0, mask: 0n };
  for (const t of tapes)
    for (let m = limit; m >= t.minutes; m--) {
      const before = best[m - t.minutes];
      if (before && (!best[m] || best[m].points < before.points + t.priority))
        best[m] = { minutes: m, points: before.points + t.priority, mask: before.mask | t.bit };
    }
  return best.filter(Boolean);
}
export function analyze(input) {
  const { tapes } = input,
    { formats, minutes, switchMin, extraMin } = setting(input.settings);
  ids(tapes, "tape");
  whole(minutes, "minutes", 1, 720);
  whole(switchMin, "switchMin");
  whole(extraMin, "extraMin");
  const limit = minutes + extraMin;
  const groups = new Map(list(formats).map((f) => [f, []]));
  check(
    limit <= 720 && groups.size <= 10 && tapes.length <= 150,
    "Allow up to 720 minutes, ten formats and 150 tapes",
  );
  for (const [i, t] of tapes.entries()) {
    fields(t, "format");
    whole(t.minutes, "tape minutes", 1);
    whole(t.priority, "priority", 1, 1e9);
    groups.get(t.format)?.push({ ...t, row: i + 1, bit: 1n << BigInt(i) });
  }
  let frontier = [{ elapsed: 0, transfer: 0, score: 0, mask: 0n }];
  for (const group of groups.values()) {
    if (!group.length) continue;
    const choices = options(group, limit),
      next = [];
    for (const p of frontier)
      for (const c of choices) {
        const elapsed = p.elapsed + c.minutes + (p.elapsed && c.minutes ? switchMin : 0);
        if (elapsed > limit) continue;
        const score = p.score + c.points;
        if (!next[elapsed] || score > next[elapsed].score)
          next[elapsed] = { elapsed, transfer: p.transfer + c.minutes, score, mask: p.mask | c.mask };
      }
    frontier = next.filter(Boolean);
  }
  const sessions = [];
  function schedule(scenario, budget) {
    const p = frontier.filter((x) => x.elapsed <= budget).reduce((a, b) => (a.score >= b.score ? a : b));
    const selected = [];
    for (const group of groups.values()) for (const t of group) if (t.bit & p.mask) selected.push(t.tape);
    sessions.push({
      scenario,
      budget,
      transferMin: p.transfer,
      changeMin: p.elapsed - p.transfer,
      elapsedMin: p.elapsed,
      spareMin: budget - p.elapsed,
      priority: p.score,
      order: selected.join(" → "),
    });
    return p.mask;
  }
  const base = schedule("Booked", minutes),
    longer = schedule("Extended", limit);
  const decisions = tapes.map((t, i) => {
    const bit = 1n << BigInt(i),
      booked = !!(base & bit),
      extended = !!(longer & bit);
    return {
      ...t,
      booked,
      extended,
      status: !groups.has(t.format)
        ? "Incompatible"
        : booked && extended
          ? "Both plans"
          : booked
            ? "Booked only"
            : extended
              ? "Added with extension"
              : t.minutes > limit
                ? "Too long even alone"
                : "Deferred",
      fitsBookedAlone: groups.has(t.format) && t.minutes <= minutes,
      fitsExtendedAlone: groups.has(t.format) && t.minutes <= limit,
    };
  });
  // Within an interval the earliest schedule at this priority stays optimal.
  const winners = [];
  for (const p of frontier) if (!winners.length || p.score > winners.at(-1).score) winners.push(p);
  const queue = [...groups.values()].flat();
  const names = (mask) => {
    let value = "";
    for (const t of queue)
      if (t.bit & mask) {
        if (value.length + t.tape.length > 2000) return value + " … [see tape rows]";
        value += (value ? " → " : "") + t.tape;
      }
    return value;
  };
  const rowIds = (mask) =>
    queue
      .filter((t) => t.bit & mask)
      .map((t) => t.row)
      .join(" | ");
  const budgets = winners.map((p, i) => {
    const next = winners[i + 1];
    const throughMin = next ? next.elapsed - 1 : limit;
    return {
      fromMin: p.elapsed,
      throughMin,
      booked: p.elapsed <= minutes && throughMin >= minutes,
      priority: p.score,
      transferMin: p.transfer,
      changeMin: p.elapsed - p.transfer,
      order: names(p.mask),
      nextImprovementMin: next?.elapsed ?? "",
      priorityGain: next ? next.score - p.score : "",
      addNext: next ? names(next.mask & ~p.mask) : "",
      dropNext: next ? names(p.mask & ~next.mask) : "",
      tapeRows: rowIds(p.mask),
      addNextRows: next ? rowIds(next.mask & ~p.mask) : "",
      dropNextRows: next ? rowIds(p.mask & ~next.mask) : "",
    };
  });
  return { sessions, decisions, budgets };
}
