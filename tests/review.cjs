const assert = require("node:assert/strict");
const {
  encode,
  transitions,
  checks,
  optimal,
  media,
} = require("../dist-api/model");
const { routingGrade } = require("../dist-api/routing");
const { match, targets } = require("../dist-api/routes");
const { flow, program } = require("../dist-api/transport");
const web = require("../dist-api/web");
const { exercises } = require("../dist-api/exercises");
const { radioGrade } = require("../dist-api/wifi");
const { linkGrade } = require("../dist-api/enlace");
const { networkGrade } = require("../dist-api/network");
const { webGrade } = require("../dist-api/webGrade");
for (let word = 0; word < 256; word++) {
  const bits = word.toString(2).padStart(8, "0");
  const equal = [...bits].slice(1).filter((b, i) => b === bits[i]).length;
  assert.equal(transitions(bits, "Manchester"), 8 + equal);
  assert.equal(transitions(bits, "NRZ-L"), 7 - equal);
  const ami = encode(bits, "AMI")
    .filter((_, i) => !(i % 2))
    .filter(Boolean);
  assert.ok(ami.every((v, i) => v === (i % 2 ? -1 : 1)));
}
assert.ok(targets.every((ip) => !match(ip, "192.0.2.0/24")));
for (let t = 2; t <= 8; t++) {
  const cheapest = media
    .filter((_, i) => checks(t, i, i).every(Boolean))
    .map((m) => m.cost);
  assert.ok(cheapest.length);
  for (let i = 0; i < media.length; i++)
    for (let j = 0; j < media.length; j++)
      assert.equal(
        optimal(t, i, j),
        i === j &&
          Math.min(...cheapest) === media[i].cost &&
          checks(t, i, j).every(Boolean),
      );
  const pat = {
    pat: true,
    reply: t - 1,
    events: Array.from({ length: t }, (_, j) => [j + 1, 5000]),
  };
  assert.ok(routingGrade(5, pat, t));
  if (t < 8) {
    pat.events[0] = [t + 1, 5000];
    assert.equal(routingGrade(5, pat, t), false);
  }
  const records = web.zone(t);
  records[1] = "2001:0DB8:0000:0000:0000:0000:0000:000" + t;
  assert.ok(webGrade(1, { tested: true, values: records }, t));
  const arr = Array(t).fill(0);
  assert.equal(flow(t, 8, [...arr, 1, 2, 1]).available, 1);
  assert.equal(flow(t, 8, [...arr, 1, 2, 0]), null);
  for (let rate = 0; rate <= 16; rate++)
    for (const m of [0, 1]) {
      const q = exercises[9].run(t, [rate, m, 1, 2, 0], "");
      const rows = q.table.slice(1);
      assert.equal(
        rows.reduce((n, r) => n + Number(r[1]), 0),
        Math.min(140, 20 + 10 * rate) * 10,
      );
      assert.ok(rows.every((r) => +r[2] <= 80));
      if (rate >= 12)
        assert.ok(rows.every((r) => r[2] === "0" && r[3] === "0"));
    }
  for (const [n, grade] of [
    [6, linkGrade],
    [6, radioGrade],
    [7, networkGrade],
    [8, routingGrade],
    [7, webGrade],
  ]) {
    for (let i = 0; i < n; i++) assert.ok(!grade(i, {}, t));
  }
}
assert.equal(program([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).finished, true);
assert.equal(
  web.http({ host: "API.REDES.TEST", method: 0, path: "/turmas" }),
  200,
);
assert.equal(web.waterfall(2, 80, 4, 0)[0].sockets, 2);
assert.equal(
  exercises[19].run(2, [0, 0], "").events.at(-1),
  "Servidor legítimo, identidade não verificada",
);
console.log(
  "Revisão OK · codificação, meios, respostas incompletas, PAT, fluxos TCP, DNS, HTTP, QoS e identidade",
);
