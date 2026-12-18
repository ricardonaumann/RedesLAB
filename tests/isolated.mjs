import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = fileURLToPath(new URL("../test-results/", import.meta.url));
const project = "redeslab-check-" + randomBytes(8).toString("hex");
const secret = () => randomBytes(24).toString("hex");
const admin = secret();
const env = {
  ...process.env, PORT: "8098", DATABASE_NAME: "redeslab", COOKIE_SECURE: "false",
  DB_SECRET: secret(), ADMIN_SECRET: admin,
};
function run(command, args, options) {
  const r = spawnSync(command, args, { stdio: "inherit", ...options });
  if (r.error) throw r.error;
  if (r.status !== 0) throw Error(command + " " + args.join(" ") + " falhou");
}
const compose = (...args) => run("docker",
  ["compose", "-f", "compose.yaml", "-p", project, ...args], { cwd: root, env });
const test = (name, ...args) => run(process.execPath,
  [fileURLToPath(new URL(name + ".mjs", import.meta.url)), ...args],
  { cwd: output, env: { ...process.env, REDESLAB_TEST_SECRET: admin } });
mkdirSync(output, { recursive: true });
console.log("Projeto de teste", project);
try {
  compose("up", "-d", "--build", "--quiet-build");
  for (let i = 0; i < 45; i++) {
    const r = await fetch("http://127.0.0.1:8098/api/state", {
      method: "POST", headers: { "Content-Type": "application/json", "X-Lab": "1" },
      body: "{}", signal: AbortSignal.timeout(3000),
    }).catch(() => null);
    if (r?.status === 401) break;
    if (i === 44) throw Error("A API de testes não iniciou.");
    await wait(1000);
  }
  test("security");
  compose("exec", "-T", "db", "psql", "-v", "ON_ERROR_STOP=1", "-U", "lab",
    "-d", "redeslab", "-c", `
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='redeslab_api'
        AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
        OR has_table_privilege('redeslab_api','"Run"','DELETE')
        OR has_schema_privilege('redeslab_api','public','CREATE')
      THEN RAISE EXCEPTION 'Permissões excessivas'; END IF;
      IF NOT EXISTS (SELECT FROM pg_stat_activity WHERE usename='redeslab_api')
      THEN RAISE EXCEPTION 'Conexão restrita não encontrada'; END IF;
    END $$`);
  console.log("Conexão da API e permissões do PostgreSQL OK");
  test("workflow", "--staff");
  if (process.argv.includes("--api")) {
    test("check", "--load", "--api-only");
  } else if (!process.argv.includes("--quick")) {
    test("check", "--resume");
    test("check", "--resume", "--deliver");
    test("check", "--load");
  }
  // Reaplicar o esquema no mesmo volume e validar os atributos do cookie.
  env.COOKIE_SECURE = "true";
  env.ADMIN_SECRET = secret();
  compose("up", "-d", "--force-recreate", "setup", "api");
  for (let i = 0; i < 45; i++) {
    const response = await fetch("http://127.0.0.1:8098/api/login", {
      method: "POST", headers: { "Content-Type": "application/json", "X-Lab": "1" },
      body: JSON.stringify({ login: "admin", password: admin }),
      redirect: "error", signal: AbortSignal.timeout(3000),
    }).catch(() => null);
    if (response?.status === 201) {
      const cookie = response.headers.get("set-cookie");
      if (!cookie?.startsWith("__Host-lab=") || !cookie.includes("; Secure"))
        throw Error("Cookie de produção inválido");
      console.log("Reinicialização com conta existente e atributos do cookie HTTPS OK");
      break;
    }
    if (i === 44 || response?.status === 401) throw Error("Erro após reiniciar a API");
    await wait(1000);
  }
} finally {
  // O nome é sempre gerado nesta execução, sem aceitar parâmetros externos.
  compose("down", "--volumes", "--rmi", "local");
}
