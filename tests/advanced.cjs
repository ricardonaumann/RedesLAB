const assert = require("node:assert/strict");
const { exercises, validConfig, starting } = require("../dist-api/exercises");
const {
  advancedGrade,
  advancedQuestions,
} = require("../dist-api/advancedGrade");
const { experiment, distance } = require("../dist-api/practiceCrypto");
const configs = [
  [1, 1, 1],
  [2, 1],
  [1, 0, 1],
  [0, 0, 1, 1],
  [1, 1, 1],
  [2, 1],
  [1, 1],
  [0, 2, 1],
  [1, 1],
  [6, 1, 1, 2, 0],
  [1, 1],
  [1, 1],
  [1, 0],
  [1],
  [1],
  [1],
  [1],
  [1, 1, 1, 1, 1],
  [1, 1, 1],
  [1, 1],
  [1, 1, 1, 2, 1, 1, 1],
  [1, 1],
  [1, 1],
  [1, 1, 1],
  [2, 1],
  [1, 1, 1, 1, 1, 1],
  [1, 1, 0, 1],
  [1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
];
const run = (k, t, v) => exercises[k].run(t, v, "RedesLAB");
async function main() {
  assert.equal(exercises.length, 29);
  assert.equal(advancedQuestions.length, 29);
  for (let t = 2; t <= 8; t++) {
    const expected = [
      1 + t,
      t,
      t,
      Math.floor(t / 2),
      t,
      t + 1,
      45 * t,
      6,
      t >= 5 ? 2 : 1,
      10 * t,
      2 * (Math.min(30, 5 * t) - 10),
      t,
      16,
      256,
      null,
      1,
      t,
      t - 1,
      10 * t,
      t,
      t,
      t,
      [7, 6, 5, 4, 3, 3, 2][t - 2],
      100 * t + 60,
      Math.max(0, 50 * t - 200),
      2 * t,
      t,
      Math.ceil(t / 2),
      7 * t,
    ];
    for (const [i, v] of configs.entries()) {
      assert.ok(validConfig(i, v));
      assert.ok(validConfig(i, starting(i).config));
      const m = run(i, t, v);
      if (expected[i] != null)
        assert.equal(m.value, expected[i], "lab " + (54 + i) + " t=" + t);
      const data = {
        ...starting(i),
        amount: t,
        config: v,
        step: m.events.length,
        answer: String(m.value),
      };
      assert.equal(advancedGrade(i, { ...data, step: 0 }, t), false);
      assert.equal(advancedGrade(i, { ...data, config: [] }, t), false);
      assert.equal(advancedGrade(i, { ...data, answer: "99999" }, t), false);
      assert.equal(advancedGrade(i, data, t), i < 12 || i > 16);
    }
    for (let rate = 0; rate <= 16; rate++)
      for (let mode = 0; mode <= 1; mode++) {
        const q = run(9, t, [rate, mode, 1, 2, 0]);
        q.table
          .slice(1)
          .forEach((r, j) =>
            assert.equal(+r[1] + +r[2] + +r[3], 10 * [t, 40, 100 - t][j]),
          );
      }
    assert.equal(run(0, t, [2, 1, 0]).value, 1);
    assert.equal(run(2, t, [2, 0, 0]).value, 0);
    assert.equal(run(6, t, [0, 1]).value, 0);
    assert.equal(run(17, t, [0, 1, 1, 1, 0]).value, 0);
    assert.equal(run(18, t, [0, 1, 1]).value, 20 * t);
    assert.equal(run(20, t, [1, 1, 1, 2, 1, 0, 1]).value, 0);
    assert.equal(run(21, t, [1, 0]).value, 0);
    assert.equal(run(27, t, [1, 0, 1]).value, 0);
  }
  assert.equal(distance("00ff", "0000"), 8);
  for (let i = 12; i <= 16; i++) {
    const config = configs[i],
      amount = 4,
      text = "RedesLAB",
      m = run(i, amount, config);
    const proof = await experiment(i, amount, config, text);
    const data = {
      amount,
      text,
      config,
      proof,
      step: m.events.length,
      answer: String(i === 14 ? distance(...proof) : m.value),
    };
    assert.ok(advancedGrade(i, data, amount));
    assert.equal(advancedGrade(i, { ...data, proof: [""] }, amount), false);
    if ([12, 13, 14, 15].includes(i))
      assert.equal(advancedGrade(i, { ...data, text: "Outro" }, amount), false);
  }
  assert.equal(
    (await experiment(12, 2, [1, 1], "demo"))[2],
    "Autenticação recusada",
  );
  assert.equal((await experiment(13, 2, [0], "demo"))[2], "Chave incompatível");
  const pair = await experiment(16, 2, [0], "demo");
  assert.notEqual(pair[0], pair[1]);
  console.log(
    "Aulas 09–12 OK · 203 metas, 238 cenários de filas, operações locais e recusas",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
