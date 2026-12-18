const assert = require("node:assert/strict");
const {
  received,
  defaultWalls,
  divider,
  coverage,
  channels,
  overlaps,
  contention,
  allocation,
  route,
  meets,
  plans,
} = require("../dist-api/radio");
const { radioGrade } = require("../dist-api/wifi");
assert.equal(
  radioGrade(3, { clients: 6, units: 3, streams: 2, answer: "" }, 6),
  false,
);
assert.equal(
  radioGrade(3, { clients: 6, units: 3, streams: 2, answer: "0" }, 6),
  true,
);
const ap = [8, 10, 18, 1],
  pair = [ap, [24, 10, 18, 1]];
const equal = (a, b) => assert.ok(Math.abs(a - b) < 1e-7);
const open = received(ap, 24, 10, []);
equal(open - received(ap, 24, 10, [divider]), 12);
equal(open, received(ap, 24, 10, [[16, 0, 16, 7, 1]]));
equal(received(ap, 9, 10, []) - received(ap, 18, 10, []), 30);
equal(received(ap, 9, 10, []), received(ap, 8, 10, []));
equal(
  received(ap, 9, 10, []) - received([8, 10, 18, 2], 9, 10, []),
  20 * Math.log10(6 / 5),
);
assert.equal(coverage(pair, [divider]), 96.25);
assert.ok(coverage(pair, defaultWalls) < coverage(pair, [divider]));
assert.deepEqual(
  overlaps(0, [
    [0, 20],
    [1, 20],
    [10, 20],
  ]),
  [15, 0, 0],
);
assert.deepEqual(
  overlaps(0, [
    [0, 20],
    [5, 20],
    [10, 20],
  ]),
  [0, 0, 0],
);
assert.equal(channels(2, 80)[0].mhz, 5985);
for (let a = 0; a <= 12; a++)
  for (let b = 0; b <= 12; b++)
    for (const hidden of [true, false])
      for (const rts of [true, false]) {
        const s = contention(a, b, hidden, rts);
        assert.equal(s.hit, a === b || (hidden && !rts && Math.abs(a - b) < 4));
        assert.equal(s.rows[0].length, s.rows[1].length);
        assert.ok(s.rows[0].length <= 36);
        if (!s.hit)
          s.rows.forEach((r, i) =>
            assert.equal(r.filter((v) => v === "BO").length, i ? b : a),
          );
      }
for (let n = 2; n <= 8; n++) {
  const points = route(
    Array.from({ length: 13 }, (_, i) => 5 * i),
    -68,
    n,
    18,
  );
  assert.equal(points.filter((s) => s.changed).length, 1);
  assert.ok(plans.some((_, j) => meets(n, j)));
  for (let u = 1; u <= 4; u++)
    for (let s = 1; s <= 4; s++) {
      const r = allocation(n, u, s);
      assert.equal(r.length, Math.ceil(n / (u * s)));
      assert.deepEqual(
        r.flat(2).filter(Boolean),
        Array.from({ length: n }, (_, i) => i + 1),
      );
    }
}
console.log(
  "Wi-Fi OK · power, walls, coverage, channels, 676 contention cases, 112 allocations, 7 routes and plans",
);
