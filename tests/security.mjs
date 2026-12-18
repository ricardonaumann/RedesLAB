import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const url = "http://127.0.0.1:8098/api/";
const secret = process.env.REDESLAB_TEST_SECRET;
assert.ok(secret, "Execute node tests/isolated.mjs");
async function call(action, body, cookie = "", status = 201, site = "same-origin") {
  const r = await fetch(url + action, {
    method: "POST", redirect: "error",
    headers: { "Content-Type": "application/json", "X-Lab": "1", cookie, "Sec-Fetch-Site": site },
    body: JSON.stringify(body),
  });
  assert.equal(r.status, status, action + " retornou " + r.status);
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.equal(r.headers.has("x-powered-by"), false);
  assert.equal(r.headers.get("x-frame-options"), "DENY");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
  assert.match(r.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  const data = await r.json();
  const header = r.headers.get("set-cookie");
  if (header) {
    assert.ok(header.includes("HttpOnly") && header.includes("SameSite=Strict"));
    assert.ok(!header.includes("Domain="));
  }
  return { data, cookie: header?.split(";")[0] };
}
const login = async (login, password) =>
  (await call("login", { login, password })).cookie;
const admin = await login("admin", secret);
const reg = randomUUID(), password = randomUUID();
const { data: user } = await call("createUser", {
  role: "Aluno", name: "Teste", email: reg + "@example.test", reg, password,
}, admin);
const first = await login(reg, password);
const second = await login(user.email, password);
assert.ok(first && second && first !== second);
const { data: state } = await call("state", {}, first);
assert.equal(state.me.role, "Aluno");
assert.ok(!("hash" in state.me) && !("defaults" in state));
assert.deepEqual(state.users, []);
await call("state", {}, first, 403, "cross-site");
await call("group", { name: "Teste" }, first, 403);
await call("state", [], first, 400);
await call("logout", {}, second);
await call("state", {}, second, 401);
await call("state", {}, first);
const reset = randomUUID();
await call("user", { id: user.id, password: reset }, admin);
await call("state", {}, first, 401);
const current = await login(reg, reset);
await call("user", { id: user.id, active: false }, admin);
await call("state", {}, current, 401);
await call("logout", {}, current);
console.log("Cabeçalhos, origem, perfil, cookies, logout, redefinição e bloqueio OK");
