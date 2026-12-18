// Executar somente no projeto temporário criado por isolated.mjs.
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:8098/api/";
assert.ok(process.env.REDESLAB_TEST_SECRET, "Execute node tests/isolated.mjs");
const id = randomUUID(),
  pwd = randomUUID();
function session() {
  let cookie = "";
  return async (action, data = {}, status = 201) => {
    const res = await fetch(base + action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Lab": "1", cookie },
      body: JSON.stringify(data),
    });
    if (res.headers.has("set-cookie"))
      cookie = res.headers.get("set-cookie").split(";")[0];
    const body = await res.json();
    assert.equal(
      res.status,
      status,
      action + " " + res.status + " " + (body.message || ""),
    );
    return body;
  };
}
const admin = session(),
  student = session(),
  teacher = session(),
  second = session();
await admin("login", {
  login: "admin",
  password: process.env.REDESLAB_TEST_SECRET,
});
const policies = (await admin("state")).defaults;
const account = (reg) => ({
  reg,
  name: "QA " + reg,
  email: reg + "@example.test",
  password: pwd,
});
await admin("createUser", { ...account(id + "p"), role: "Professor" });
await teacher("login", { login: id + "p", password: pwd });
const { id: gid, code } = await teacher("group", { name: "QA " + id });
const other = await admin("group", { name: "Outra turma " + id });
await teacher("rules", { gid: other.id, lab: 0, rule: policies[0] }, 403);
await student("signup", { ...account(id), code });
await student("login", { login: id, password: pwd });
await second("login", { login: id, password: pwd });
await student("begin", { gid: other.id, lab: 0 }, 403);
const rules = (lab, patch) =>
  teacher("rules", { gid, lab, rule: { ...policies[lab], ...patch } });
const begin = (lab, status) => student("begin", { gid, lab }, status);
await rules(1, { prior: true });
await begin(1, 403);
await rules(0, { from: new Date(Date.now() + 3600000).toISOString() });
await begin(0, 403);
await rules(0, { limit: 1, show: false });
const attempt = await begin(0);
assert.equal((await begin(0)).id, attempt.id);
const body = {
  gid,
  lab: 0,
  id: attempt.id,
  data: { step: 8, msg: "rede", choice: 1, note: "feito" },
};
await student("save", body);
assert.deepEqual((await second("state")).runs[0].data, body.data);
await rules(0, { open: false });
await student("submit", body, 403);
await rules(0, { target: 8, limit: 1 });
await student("submit", body);
await student("save", body, 403);
await begin(0, 403);
const submitted = (await student("state")).runs[0];
assert.equal(submitted.score, 10);
assert.equal(submitted.policy.target, 4);
assert.equal(submitted.result, undefined);
assert.equal(submitted.policy.key, undefined);
await teacher("review", {
  gid,
  id: attempt.id,
  score: 8.5,
  comment: "  =revisado",
});
assert.equal((await student("state")).runs[0].score, 8.5);
await teacher("archive", { gid });
await begin(1, 403);
await teacher("archive", { gid });
await begin(1);
console.log(
  "Permissões, período, pré-requisito, retomada, limite, gabarito oculto, revisão e arquivo OK",
);
await teacher("group", { name: "Cópia inválida", source: other.id }, 403);
await rules(8, { limit: 1 });
const cases = [
  [
    "Regras simultâneas",
    async () => {
      await Promise.all(
        [2, 3, 4, 5, 6, 7].map((lab) => rules(lab, { target: 8 })),
      );
      const g = (await teacher("state")).groups[0];
      assert.deepEqual(
        g.rules.slice(2, 8).map((r) => r.target),
        Array(6).fill(8),
      );
    },
  ],
  [
    "Início simultâneo",
    async () => {
      const ids = await Promise.all(Array.from({ length: 6 }, () => begin(8)));
      assert.equal(new Set(ids.map((r) => r.id)).size, 1);
    },
  ],
  [
    "Correção decimal",
    async () => {
      await rules(4, { target: 5 });
      const test = async (answer) => {
        const { id } = await begin(4);
        await student("submit", {
          gid,
          id,
          lab: 4,
          data: { size: 1000, rate: 5, answer, choice: 0, note: "teste" },
        });
        return (await student("state")).runs.find((r) => r.id === id).score;
      };
      assert.equal(await test("1,60"), 10);
      assert.equal(await test("1.59"), 4);
      assert.equal(await test("1.61"), 4);
    },
  ],
  [
    "Senha com espaços e encerramento de outras sessões",
    async () => {
      await student("password", { current: pwd, password: " " + pwd + " " });
      await second("state", {}, 401);
      await student("password", { current: " " + pwd + " ", password: pwd });
    },
  ],
  [
    "E-mail com mais de 120 caracteres",
    async () => {
      const long = "a".repeat(55) + "@" + "b".repeat(58) + ".example.test";
      const reg = id + "l";
      await teacher("enroll", {
        ...account(reg),
        email: id.slice(0, 6) + long,
        gid,
      });
      await second("login", { login: id.slice(0, 6) + long, password: pwd });
    },
  ],
];
for (const [label, fn] of cases) {
  try {
    await fn();
    console.log(label, "OK");
  } catch (e) {
    console.log(label, e.message);
    process.exitCode = 1;
  }
}
if (process.argv.includes("--staff") && !process.exitCode) {
  const { teacherUI } = await import("./teacher.mjs");
  await teacherUI({ id, pwd, teacher, gid, student, rules, begin });
}
