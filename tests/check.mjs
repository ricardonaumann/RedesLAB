import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const url = "http://127.0.0.1:8098";
const secret = process.env.REDESLAB_TEST_SECRET;
assert.ok(secret, "Execute node tests/isolated.mjs");
const id = Date.now().toString(),
  password = randomUUID();
function session() {
  let cookie = "";
  return async (a, b = {}, status = 201) => {
    const res = await fetch(url + "/api/" + a, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Lab": "1", cookie },
      body: JSON.stringify(b),
    });
    cookie = res.headers.get("set-cookie")?.split(";")[0] || cookie;
    const v = await res.json();
    assert.equal(res.status, status, a + " " + v?.message);
    return v;
  };
}
const admin = session();
await admin("login", { login: "admin", password: secret });
const { id: gid, code } = await admin("group", { name: "Laboratório " + id });
const student = session();
await student("signup", {
  code,
  reg: id,
  name: "Aluno Teste",
  email: id + "@test.example",
  password,
});
await student("login", { login: id, password });
assert.equal((await student("state")).groups[0].rules[0].key, undefined);
await student("review", { gid }, 403);
function physicalSolutions(targets) {
  const [a, b, c, d, e, f, g] = targets;
  const medium = [0, 1, 2, 3, 4, 2, 3][g - 2];
  return [
    {
      freq: a,
      phase: 90,
      velocity: 2,
      noise: 0,
      amp: 5,
      digital: true,
      answer: (200 / a).toFixed(2),
      choice: 1,
    },
    {
      bits: "1".repeat(b) + "0".repeat(8 - b),
      coding: "Manchester",
      answer: String(b === 8 ? 15 : 14),
      choice: 2,
    },
    {
      mode: "QPSK",
      baud: c,
      bits: "00011011",
      symbol: 1,
      answer: String(c * 2),
      choice: 0,
    },
    {
      mux: "TDM",
      channels: d,
      speed: 4,
      slot: 0,
      answer: String(d * 4),
      choice: 1,
    },
    { bw: e, power: 15, noise: 1, levels: 8, answer: String(e * 4), choice: 2 },
    {
      fiber: "Monomodo",
      km: f,
      splices: 2,
      angle: 5,
      answer: (0.35 * f + 1.2).toFixed(2).replace(".", ","),
      choice: 0,
    },
    { medium, port: medium, choice: 1 },
  ];
}
function linkSolutions([a, b, c, d, e, f]) {
  const other = d === 2 ? 3 : 2,
    priority = [8, 8, 8, 8],
    root = (e - 1) % 4;
  priority[root] = 0;
  return [
    {
      src: "02:00:00:00:00:01",
      dst: "02:00:00:00:00:0" + a,
      type: "0800",
      payload: "FURB",
      tamper: false,
      answer: "64",
      choice: 1,
    },
    {
      bits: "0000000011111111",
      flips: [b - 1, b + 7],
      answer: "crc",
      choice: 2,
    },
    {
      from: c - 1,
      to: 0,
      events: Array.from({ length: c }, (_, k) => [k, k === 0 ? 1 : 0]),
      choice: 0,
    },
    {
      access: [d, other, d, other],
      trunks: [true, true],
      allowed: [d],
      from: 0,
      to: 2,
      tested: true,
      choice: 1,
    },
    { priority, cost: [4, 4, 4, 4, 4, 4], down: [root], choice: 2 },
    {
      device: "Switch",
      delay: f,
      offset: 0,
      trials: [
        [0, f, 0],
        [0, f, f],
        [1, f, 0],
      ],
      choice: 0,
    },
  ];
}
function wifiSolutions([a, b, c, d, e, f]) {
  const band = (b - 2) % 3,
    plan = e - 1;
  return [
    {
      aps: [
        [8, 10, 18, 1],
        [24, 10, 18, 1],
      ],
      walls: [[16, 0, 16, 20, 2]],
      probe: [7, 5],
      choice: 1,
    },
    {
      band,
      nets: (band ? [0, 1, 2] : [0, 5, 10]).map((idx) => [
        idx,
        band ? 40 : 20,
        10 + b,
      ]),
      choice: 2,
    },
    {
      a: c,
      b: c + 2,
      hidden: true,
      rts: true,
      step: 0,
      runs: [
        [c, c + 2, true, false],
        [c, c + 2, true, true],
      ],
      choice: 0,
    },
    {
      clients: d,
      units: Math.ceil(d / 2),
      streams: 2,
      answer: String(d % 2),
      choice: 1,
    },
    { plan, compare: [0, plan], choice: 2 },
    {
      positions: Array.from({ length: 13 }, (_, i) => 5 * i),
      threshold: -68,
      margin: f,
      power: 18,
      choice: 0,
    },
  ];
}
function ipSolutions([a, b, c, d, e, f, g]) {
  const block = 2 ** (10 - a),
    base = Math.floor(74 / block) * block;
  let start = 0;
  const rows = [8 * b + 2, 4 * b + 1, 2 * b + 1, b].map((n) => {
    let size = 4;
    while (size - 2 < n) size *= 2;
    const r = [n, start, 32 - Math.log2(size)];
    start += size;
    return r;
  });
  const count = Math.ceil((1000 * d) / 1480);
  return [
    {
      ip: "192.168.10.74",
      prefix: 22 + a,
      network: "192.168.10." + base,
      broadcast: "192.168.10." + (base + block - 1),
      hosts: String(block - 2),
      choice: 0,
    },
    { rows, choice: 2 },
    {
      version: 6,
      proto: 17,
      ttl: 64,
      bytes: 100 * c,
      traffic: 0,
      flow: 0,
      answer: String(100 * c + 40),
      choice: 1,
    },
    {
      version: 4,
      bytes: 1000 * d,
      mtu: 1500,
      df: false,
      source: false,
      count: String(count),
      offset: String((count - 1) * 185),
      choice: 0,
    },
    {
      version: 4,
      host: e,
      step: 3,
      events: [
        [4, e],
        [6, e],
        [4, e],
      ],
      choice: 1,
    },
    {
      mode: 2,
      id: f,
      step: 4,
      events: [
        [0, f],
        [1, f],
        [2, f],
      ],
      choice: 2,
    },
    {
      ip: "2001:db8:" + g + "::ab",
      prefix: 48,
      short: "2001:db8:" + g + "::ab",
      network: "2001:db8:" + g + "::/48",
      choice: 0,
    },
  ];
}
function routeSolutions([a, b, c, d, e, f, g, h]) {
  const costs = [3, 6, 2, 3, 2, 2, 4, 3, 6],
    [source, dest, dist] = [
      [0, 1, 2],
      [0, 5, 3],
      [0, 3, 3],
      [2, 4, 2],
      [3, 5, 2],
      [2, 5, 3],
      [1, 2, 2],
    ][c - 2];
  return [
    { ttl: a + 2, dest: 0, step: 4, answer: String(a - 1), choice: 0 },
    {
      net: b,
      up: [true, true, false],
      routes: [
        [0, 3, 1],
        [1, 0, 0],
        [1, 2, 2],
        [2, 3, 1],
      ],
      node: 2,
      hop: 1,
      lan: 3,
      tested: true,
      choice: 1,
    },
    {
      cost: costs.map((v, j) => (j === c - 2 ? 0 : v)),
      source,
      dest,
      step: 4,
      answer: String(dist),
      choice: 2,
    },
    {
      cost: [d, ...costs.slice(1)],
      source: 0,
      dest: 5,
      step: 6,
      answer: String(Math.min(d + 4, 11)),
      choice: 0,
    },
    {
      prefs: [100, 100, 100 + 10 * e],
      enabled: [true, true, true],
      loop: [false, false, false],
      answer: "64503",
      choice: 1,
    },
    {
      host: f,
      port: 5000,
      pat: true,
      reply: f - 1,
      events: Array.from({ length: f }, (_, i) => [i + 1, 5000]),
      choice: 2,
    },
    {
      left: g,
      right: 9,
      ga: g,
      gb: 9,
      mode: 0,
      ports: [true, true],
      allowed: [g, 9],
      routing: false,
      tested: true,
      choice: 0,
    },
    {
      groups: Array.from({ length: 8 }, (_, i) => (i < h ? 1 : 0)),
      group: 1,
      v6: true,
      sent: true,
      answer: String(h + Math.ceil(h / 2) + Math.ceil(h / 4)),
      choice: 1,
    },
  ];
}
function transportSolutions([a, b, c, d, e, f, g]) {
  return [
    {
      client: 1000,
      server: 5000,
      bytes: 100 * a,
      reset: false,
      step: 9,
      answer: String(1001 + 100 * a),
      choice: 0,
    },
    {
      mss: 100,
      issue: 1,
      at: b,
      step: 9,
      answer: String(1 + (b - 1) * 100),
      choice: 1,
    },
    {
      capacity: c,
      limit: 8,
      actions: [...Array(c).fill(0), 1, 2, 1],
      choice: 2,
    },
    {
      threshold: 8,
      loss: d + 3,
      mode: 2,
      answer: String(Math.floor((d + 7) / 2)),
      choice: 0,
    },
    {
      rtt: 80,
      spacing: 10,
      loss: e,
      time: 140,
      answer: String(5 + Math.floor((e - 1) / 2)),
      choice: 1,
    },
    {
      service: 2,
      port: 50002,
      connections: [
        ...Array.from({ length: f }, (_, i) => [0, 50001 + i]),
        [2, 50001],
      ],
      reply: f,
      choice: 0,
    },
    {
      server: 8000 + g,
      client: 8000 + g,
      message: "Rede" + g,
      history: Array.from({ length: 12 }, (_, i) => i),
      choice: 2,
    },
  ];
}
function webSolutions([a, b, c, d, e, f, g]) {
  const body = JSON.stringify({ nome: "Redes" + c });
  return [
    {
      site: 0,
      ttl: a * 10,
      actions: [...Array(10).fill(0), 2, ...Array(8).fill(0)],
      answer: "6",
      choice: 0,
    },
    {
      values: [
        "192.0.2." + b,
        "2001:db8::" + b,
        "app.redes.test.",
        "10 mail.redes.test.",
        "turma=" + b,
        "ns1.redes.test.",
        "ns1.redes.test. admin.redes.test. 1 3600 600 86400 60",
        "app.redes.test.",
      ],
      tested: true,
      choice: 1,
    },
    {
      method: 1,
      path: "/turmas",
      host: "api.redes.test",
      type: 1,
      body,
      status: 1,
      response: body,
      checked: true,
      choice: 2,
    },
    { count: 10, rtt: 80, lanes: 2, loss: d, answer: String(d - 1), choice: 0 },
    {
      ttl: e * 10,
      actions: [0, 0, 1, ...Array(e).fill(3), 0],
      answer: "3",
      choice: 1,
    },
    {
      mode: 1,
      down: 0,
      count: 2 * f,
      answer: String([2, 2, 2, 3, 3, 4, 4][f - 2]),
      choice: 2,
    },
    {
      method: 0,
      id: g,
      body: "",
      history: [
        [1, g, '{"nome":"Redes"}'],
        [0, g, ""],
        [2, g, '{"nome":"Web"}'],
        [3, g, ""],
        [0, g, ""],
      ],
      choice: 0,
    },
  ];
}
import models from "../dist-api/exercises.js";
import operations from "../dist-api/practiceCrypto.js";
const goals = [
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
async function advancedSolutions(ts) {
  const list = [];
  for (const [i, config] of goals.entries()) {
    const amount = ts[i],
      text = "RedesLAB";
    const model = models.exercises[i].run(amount, config, text);
    const proof = models.isCrypto(i)
      ? await operations.experiment(i, amount, config, text)
      : [];
    const answer = String(
      i === 14 ? operations.distance(...proof) : model.value,
    );
    list.push({
      amount,
      config,
      text,
      proof,
      answer,
      step: model.events.length,
      choice: i % 3,
    });
  }
  return list;
}
const solutions = [
  { step: 8, msg: "Rede", choice: 1 },
  { shape: "Malha", off: [0, 1], down: [], choice: 0 },
  { clients: 6, capacity: 12, choice: 1 },
  { path: "IX", delay: 3, hop: 4, choice: 2 },
  { size: 1000, rate: 5, answer: "1.60", choice: 0 },
  ...physicalSolutions([4, 5, 3, 4, 6, 5, 4]),
  ...linkSolutions([4, 3, 4, 5, 2, 4]),
  ...wifiSolutions([5, 2, 4, 6, 3, 5]),
  ...ipSolutions([4, 5, 6, 4, 7, 3, 5]),
  ...routeSolutions([6, 4, 3, 5, 4, 3, 6, 5]),
  ...transportSolutions([4, 3, 4, 5, 4, 3, 5]),
  ...webSolutions([4, 5, 3, 4, 3, 6, 2]),
  ...(await advancedSolutions(models.defaults)),
];
if (process.argv.includes("--resume")) {
  const { resume } = await import("./resume.mjs");
  await resume({ url, student, gid, id, password, solutions });
  process.exit(0);
}
for (const [lab, data] of solutions.entries()) {
  const body = {
    gid,
    lab,
    id: (await student("begin", { gid, lab })).id,
    data: { ...data, note: "teste" },
  };
  await student("save", body);
  await student("submit", body);
  await student("submit", body, 403);
}
assert.deepEqual(
  (await student("state")).runs.map((a) => a.score),
  Array(82).fill(10),
);
await admin("ranking", { gid, enabled: true });
assert.equal((await student("state")).ranks[gid][0].total, 820);
await admin("ranking", { gid, enabled: false });
console.log("82 labs OK");
const policies = (await admin("state")).defaults;
for (let t = 2; t <= 8; t++) {
  for (const [k, s] of [
    { step: 8, msg: "x".repeat(t), choice: 1 },
    {
      shape: "Malha",
      off: [1, 2, 3, 4, 6, 7, 8, 10].slice(0, t),
      down: [],
      choice: 0,
    },
    { clients: t, capacity: t * 2, seconds: 1, choice: 1 },
    { path: "IX", hop: 4, delay: t, choice: 2 },
    { size: 1000, rate: t, answer: (8 / t).toFixed(2), choice: 0 },
    ...physicalSolutions(Array(7).fill(t)),
    ...linkSolutions(Array(6).fill(t)),
    ...wifiSolutions(Array(6).fill(t)),
    ...ipSolutions(Array(7).fill(t)),
    ...routeSolutions(Array(8).fill(t)),
    ...transportSolutions(Array(7).fill(t)),
    ...webSolutions(Array(7).fill(t)),
    ...(await advancedSolutions(Array(29).fill(t))),
  ].entries()) {
    const lab = k;
    await admin("rules", { gid, lab, rule: { ...policies[lab], target: t } });
    const id = (await student("begin", { gid, lab })).id;
    await student("submit", {
      lab,
      gid,
      id,
      data: { ...s, note: " alvo " + t },
    });
  }
  const { runs } = await student("state");
  assert.ok(
    runs.slice(0, 82).every((r) => r.score === 10 && r.policy.target === t),
    JSON.stringify(
      runs
        .slice(0, 82)
        .filter((r) => r.score !== 10)
        .map((r) => [r.lab + 1, r.score, t]),
    ),
  );
}
for (let lab = 0; lab < 82; lab++) {
  await admin("rules", { gid, lab, rule: policies[lab] });
  const id = (await student("begin", { gid, lab })).id;
  await student("submit", {
    lab,
    gid,
    id,
    data: { choice: solutions[lab].choice, note: "sem prática" },
  });
}
assert.ok(
  (await student("state")).runs.slice(0, 82).every((r) => r.score === 4),
);
console.log("574 targets and 82 negative checks OK");
if (process.argv.includes("--load")) {
  const start = Date.now();
  await Promise.all(
    Array.from({ length: 60 }, async (_, n) => {
      const api = session(),
        reg = id + "x" + n;
      await api("signup", {
        reg,
        email: reg + "@test.example",
        name: "Teste " + n,
        password,
        code,
      });
      await api("login", { login: reg, password });
      const lab = (n * 17) % 82,
        run = (await api("begin", { gid, lab })).id;
      const body = {
        gid,
        lab,
        id: run,
        data: { ...solutions[lab], note: "ok" },
      };
      await api("save", body);
      await api("submit", body);
      const state = await api("state");
      assert.equal(state.runs.length, 1);
      assert.equal(state.runs[0].score, 10);
    }),
  );
  console.log("60 sessions OK", Date.now() - start);
}
if (process.argv.includes("--api-only")) process.exit(0);
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  page.on("response", (res) => {
    if (
      res.url().includes("/api/") &&
      res.status() >= 400 &&
      ![401].includes(res.status())
    )
      errors.push(res.url() + " " + res.status());
  });
  await page.goto(url);
  await page.locator("[name=login]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "login.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "mobile.png" });
  await page.setViewportSize({ width: 1366, height: 850 });
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.fill("[name=login]", id);
  await page.fill("[name=password]", password);
  await click("Entrar");
  await page.locator(".hero").waitFor();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "home.png" });
  if (!process.argv.includes("--advanced-ui")) {
    await click("Encapsulamento TCP/IP");
    await click("Iniciar tentativa");
    for (let i = 0; i < 8; i++) await click("Avançar");
    await click("B · Quadro");
    await page.fill("textarea", "Dados recebidos");
    await page.getByText("Salvo", { exact: false }).first().waitFor();
    await page.reload();
    await click("Encapsulamento TCP/IP");
    assert.equal(await page.inputValue("textarea"), "Dados recebidos");
    await click("Entregar atividade");
    await page.getByText("Entregue · Nota 10 / 10").first().waitFor();
    await page.getByText("Certificado de conclusão · Aula 02").waitFor();
    await page.getByText("Certificado de conclusão · Aula 01").waitFor();
    for (const [j, name] of [
      "Topologias de rede",
      "Circuitos e pacotes",
      "Arquitetura da Internet",
      "Desempenho de redes",
    ].entries()) {
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".bench"),
        range = (i, n) =>
          bench.locator("input[type=range]").nth(i).fill(String(n));
      if (j === 0) {
        await click("Malha");
        for (const dest of [2, 3])
          await bench
            .getByRole("button", { name: "Enlace 1 a " + dest, exact: true })
            .press("Enter");
      }
      if (j === 1) {
        await range(0, 6);
        await range(1, 12);
      }
      if (j === 2) {
        await click("IX");
        await range(0, 3);
        for (let h = 0; h < 4; h++) await click("Avançar");
      }
      if (j === 3) {
        await range(0, 1000);
        await range(1, 5);
        await bench.getByLabel("Seu cálculo de transmissão (ms)").fill("1,60");
      }
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile overflow",
      );
      await page.setViewportSize({ width: 1366, height: 850 });
      await page
        .locator(".option")
        .nth(solutions[j + 1].choice)
        .click();
      await page.fill("textarea", "Revisão da introdução às redes");
      await click("Entregar atividade");
      await page
        .locator("main section")
        .filter({ hasText: name })
        .filter({ hasText: "Tentativa 10 " })
        .first()
        .getByText("Entregue · Nota 10 / 10")
        .first()
        .waitFor();
    }
    console.log("Aula 01 UI OK");
    await click("02 Camada física");
    for (const [idx, name] of [
      "Sinais e ondas",
      "Codificação digital",
      "Modulação digital",
      "Multiplexação",
      "Ruído e capacidade",
      "Fibra óptica",
      "Meios de transmissão",
    ].entries()) {
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".physical");
      await bench.waitFor();
      if (idx === 2) {
        await click("QPSK");
        await page
          .getByLabel("Sequência binária", { exact: true })
          .fill("00011011");
        await page
          .getByLabel("Taxa de símbolos", { exact: true })
          .press("ArrowRight");
        await page.getByPlaceholder("Sua resposta", { exact: false }).fill("6");
        await page.locator(".option").first().click();
        await page.fill("textarea", "Dois bits por símbolo.");
        await page.getByText("Salvo", { exact: false }).first().waitFor();
        await page.waitForTimeout(400);
        await page.setViewportSize({ width: 1366, height: 1250 });
        await bench.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.locator(".bench").screenshot({ path: "aula02.png" });
        await page.setViewportSize({ width: 1366, height: 850 });
        await click("Entregar atividade");
        await page
          .locator("main section")
          .filter({ hasText: "Modulação digital" })
          .filter({ hasText: "Tentativa 10 " })
          .first()
          .getByText("Entregue · Nota 10 / 10")
          .first()
          .waitFor();
      } else {
        await page.setViewportSize({ width: 390, height: 844 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          name + " mobile overflow",
        );
        await page.setViewportSize({ width: 1366, height: 850 });
      }
    }
    await click("Meu progresso");
    await page.getByText("Certificado de conclusão · Aula 03").waitFor();
    await click("03 Enlace e Ethernet");
    for (const name of [
      "Quadros Ethernet",
      "Detecção de erros",
      "Switch Ethernet",
      "VLANs e trunk",
      "Spanning Tree",
      "Colisões Ethernet",
    ]) {
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".ethernet");
      await bench.waitFor();
      if (name === "Switch Ethernet") {
        await click("Enviar quadro");
        await bench.getByText("A → B · Flooding").first().waitFor();
        await click("Inverter sentido");
        await click("Enviar quadro");
        await bench.getByText("B → A · Unicast conhecido").first().waitFor();
        await page.setViewportSize({ width: 1366, height: 1680 });
        await bench.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(400);
        await page.locator(".bench").screenshot({ path: "aula03.png" });
        await page.setViewportSize({ width: 390, height: 844 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          "Switch mobile overflow",
        );
        await page.setViewportSize({ width: 1366, height: 850 });
        await bench.locator("select").first().selectOption("8");
        await click("Enviar quadro");
        await bench.getByText("I → A · Filtragem").first().waitFor();
        await bench.locator("select").first().selectOption("2");
        await click("Enviar quadro");
        await page.locator(".option").first().click();
        await page.fill("textarea", "A e I compartilham o segmento P1.");
        await click("Entregar atividade");
        await page
          .locator("main section")
          .filter({ hasText: "Switch Ethernet" })
          .filter({ hasText: "Tentativa 10 " })
          .first()
          .getByText("Entregue · Nota 10 / 10")
          .first()
          .waitFor();
        await page.setViewportSize({ width: 1366, height: 850 });
        continue;
      }
      if (name === "VLANs e trunk") {
        await click("Testar comunicação");
        await bench.getByText(/exige trunk/).waitFor();
        await bench.getByRole("checkbox").first().check();
        await bench.getByRole("checkbox").last().check();
        await click("Testar comunicação");
        await bench.getByText(/VLANs diferentes/).waitFor();
        await bench.locator("select").nth(2).selectOption("2");
        await click("Testar comunicação");
        await bench.getByText(/VID 2 aplicado/).waitFor();
      }
      if (name === "Detecção de erros") {
        await click("Inverter bit 3");
        await click("Inverter bit 11");
        assert.equal(await bench.getByText("Erro não detectado").count(), 2);
      }
      if (name === "Spanning Tree") {
        await click("Alternar S1–S2");
        await bench.getByText(/malha completa · S/).waitFor();
      }
      if (name === "Colisões Ethernet") {
        await click("Registrar ensaio");
        await bench.getByText(/Últimos ensaios · 1/).waitFor();
      }
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile overflow",
      );
      await page.setViewportSize({ width: 1366, height: 850 });
    }
    console.log("Aula 03 UI OK");
    await click("Meu progresso");
    await page.getByText("Certificado de conclusão · Aula 04").waitFor();
    await click("04 Redes sem fio");
    for (const name of [
      "Cobertura Wi-Fi",
      "Canais Wi-Fi",
      "Acesso com CSMA/CA",
      "OFDMA e MU-MIMO",
      "Tecnologias de acesso",
      "Roaming Wi-Fi",
    ]) {
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".wireless");
      await bench.waitFor();
      if (name === "Cobertura Wi-Fi") {
        await page.getByLabel("Posição X", { exact: true }).press("ArrowRight");
        await page.getByLabel("Posição X", { exact: true }).press("ArrowRight");
        for (let i = 0; i < 5; i++)
          await page
            .getByLabel("Posição Y", { exact: true })
            .press("ArrowRight");
        for (let i = 0; i < 3; i++)
          await page
            .getByLabel("Potência", { exact: true })
            .press("ArrowRight");
        await click("Adicionar AP");
        for (let i = 0; i < 3; i++)
          await page
            .getByLabel("Potência", { exact: true })
            .press("ArrowRight");
        await click("Escritório");
        await click("Parede");
        const map = bench.locator(".rf-map > svg");
        await map.click({ position: { x: 25, y: 60 } });
        await map.click({ position: { x: 85, y: 60 } });
        await bench.getByText("Paredes · 11/24").waitFor();
        await click("Remover última");
        await click("Mover AP");
        await page.setViewportSize({ width: 1366, height: 1560 });
        await bench.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(400);
        await page.locator(".bench").screenshot({ path: "aula04.png" });
        await click("Duas salas");
        await bench.getByText("96,3%").waitFor();
        await click("Sonda");
        await map.click({ position: { x: 58, y: 93 } });
      } else if (name === "Canais Wi-Fi") {
        await click("6 GHz");
        await bench.locator("select").nth(1).selectOption("80");
        await bench.getByText("5985 MHz", { exact: false }).first().waitFor();
      } else if (name === "Acesso com CSMA/CA") {
        await click("Registrar ensaio");
        await bench.getByText("Colisão", { exact: true }).first().waitFor();
        await bench.getByRole("checkbox").last().check();
        await click("Registrar ensaio");
        await bench.getByText("2 entregas").waitFor();
      } else if (name === "OFDMA e MU-MIMO") {
        await page.getByLabel("RUs", { exact: true }).press("ArrowRight");
        await bench.getByText("OFDMA · um fluxo").waitFor();
      } else if (name === "Tecnologias de acesso") {
        await bench.getByRole("checkbox").nth(2).check();
        await bench.getByText("FTTH / GPON · Atende").waitFor();
      } else {
        for (let j = 0; j < 12; j++) await click("Avançar 5 m");
        await bench.getByText("Associado ao AP 2").waitFor();
      }
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile overflow",
      );
      await page.setViewportSize({ width: 1366, height: 850 });
      if (name === "Cobertura Wi-Fi") {
        await page.locator(".option").nth(1).click();
        await page.fill("textarea", "Duas salas e dois pontos de acesso.");
        await click("Entregar atividade");
        await page
          .locator("main section")
          .filter({ hasText: name })
          .filter({ hasText: "Tentativa 10 " })
          .first()
          .getByText("Entregue · Nota 10 / 10")
          .first()
          .waitFor();
      }
    }
    console.log("Aula 04 UI OK");
    await click("Meu progresso");
    await page.getByText("Certificado de conclusão · Aula 05").waitFor();
    await click("05 IPv4 e IPv6");
    for (const name of [
      "Subnetting IPv4",
      "Planejamento VLSM",
      "Cabeçalhos IP",
      "Fragmentação IP",
      "ARP e NDP",
      "DHCP e SLAAC",
      "Endereçamento IPv6",
    ]) {
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".ip-lab");
      await bench.waitFor();
      const field = (label, v) =>
        bench.getByLabel(label, { exact: true }).fill(v);
      const snap = async (path) => {
        await page.setViewportSize({ width: 1366, height: 1580 });
        await bench.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(350);
        await page.locator(".bench").screenshot({ path });
      };
      if (name === "Subnetting IPv4") {
        await click("/31");
        await bench.getByText(/Enlace ponto a ponto conforme/).waitFor();
        await click("/26");
        await click("Bit 32");
        assert.equal(
          await bench.getByLabel("Endereço IPv4", { exact: true }).inputValue(),
          "192.168.10.74",
        );
        await field("Endereço de rede", "192.168.10.64");
        await field("Broadcast", "192.168.10.127");
        await field("Hosts utilizáveis", "62");
        await snap("aula05.png");
      } else if (name === "Planejamento VLSM") {
        assert.equal(await bench.locator(".ip-warn").count(), 4);
        for (let j = 0; j < 4; j++) {
          const box = bench.locator(".ip-grid3").nth(j);
          await box
            .locator("input")
            .last()
            .fill(String([0, 64, 96, 112][j]));
          await box.locator("select").selectOption(String(26 + j));
        }
        await bench.getByText("4 / 4", { exact: true }).waitFor();
        await snap("vlsm.png");
      } else if (name === "Cabeçalhos IP") {
        await click("IPv6");
        await bench.getByText("Hop Limit", { exact: true }).first().waitFor();
      } else if (name === "Fragmentação IP") {
        await click("IPv6");
        await bench.getByText(/Descartado no roteador/).waitFor();
        await bench.locator("input[type=checkbox]").check();
        assert.equal(await bench.locator("tbody tr").count(), 3);
      } else if (name === "ARP e NDP") {
        for (let j = 0; j < 3; j++) await click("Próxima etapa");
        await click("Nova sequência");
        await click("Próxima etapa");
        await bench.getByText(/Entrada local válida/).waitFor();
        await click("NDP · IPv6");
        for (let j = 0; j < 3; j++) await click("Próxima etapa");
        assert.equal(await bench.locator("tbody tr").count(), 2);
      } else if (name === "DHCP e SLAAC") {
        for (const [proto, n] of [
          ["DHCPv4", 4],
          ["DHCPv6", 7],
          ["SLAAC", 4],
        ]) {
          await click(proto);
          for (let j = 0; j < n; j++) await click("Próxima etapa");
          await bench.getByText(proto + " · rede 2").waitFor();
        }
      } else {
        await field("Endereço IPv6", "2001::db8::ab");
        await bench.getByRole("alert").waitFor();
        await click("Desafio");
        await click("/48");
        await bench.getByText("Documentação", { exact: true }).waitFor();
      }
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile overflow",
      );
      await page.setViewportSize({ width: 1366, height: 850 });
      if (["Subnetting IPv4", "Planejamento VLSM"].includes(name)) {
        await page
          .locator(".option")
          .nth(name === "Subnetting IPv4" ? 0 : 2)
          .click();
        await page.fill("textarea", "Plano calculado e conferido.");
        await click("Entregar atividade");
        await page
          .locator("main section")
          .filter({ hasText: name })
          .filter({ hasText: "Tentativa 10 " })
          .first()
          .getByText("Entregue · Nota 10 / 10")
          .first()
          .waitFor();
      }
    }
    console.log("Aula 05 UI OK");
    await click("Meu progresso");
    await page.getByText("Certificado de conclusão · Aula 06").waitFor();
    await click("06 Roteamento");
    for (const name of [
      "Encaminhamento IP",
      "Roteamento estático",
      "Bellman-Ford e RIP",
      "Dijkstra e OSPF",
      "Políticas BGP",
      "NAT e PAT",
      "Roteamento entre VLANs",
      "Multicast",
    ]) {
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".routing");
      await bench.waitFor();
      const setSelect = (label, v) =>
        bench.getByLabel(label, { exact: true }).selectOption(String(v));
      const snap = async (path) => {
        await page.setViewportSize({ width: 1366, height: 1880 });
        await bench.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(400);
        await page.locator(".bench").screenshot({ path });
      };
      if (name === "Encaminhamento IP") {
        await click("Avançar");
        await bench.getByText("Prefixo vencedor").waitFor();
        for (let j = 0; j < 3; j++) await click("Avançar");
        await bench.getByText("Entregue ao PC B").waitFor();
      } else if (name === "Roteamento estático") {
        await click("R2–R3");
        await bench.getByLabel("Cenário", { exact: true }).press("ArrowRight");
        await bench.getByLabel("Cenário", { exact: true }).press("ArrowRight");
        for (const [node, lan, hop] of [
          [0, 3, 1],
          [1, 0, 0],
          [1, 2, 2],
          [2, 3, 1],
        ]) {
          await setSelect("Roteador", node);
          await setSelect("Destino", lan);
          await setSelect("Próximo salto", hop);
          await click("Salvar rota");
        }
        await click("Testar ida e volta");
        await bench.getByText(/Volta .*Entregue/).waitFor();
      } else if (name === "Bellman-Ford e RIP") {
        await click("Alternar A–C");
        for (let j = 0; j < 4; j++) await click("Avançar");
        await bench.getByText("Convergência confirmada").waitFor();
        await bench
          .getByLabel("Distância final em saltos", { exact: true })
          .fill("3");
        await snap("rip.png");
      } else if (name === "Dijkstra e OSPF") {
        await setSelect("Custo A–B", 5);
        for (let j = 0; j < 6; j++) await click("Avançar");
        await bench.getByText("Cálculo concluído").waitFor();
        await bench.getByLabel("Custo mínimo", { exact: true }).fill("9");
        await snap("aula06.png");
      } else if (name === "Políticas BGP") {
        await bench.getByText(/Saída pelo AS 64502/).waitFor();
        await bench.getByRole("checkbox").nth(3).check();
        await bench.getByText(/Saída pelo AS 64501/).waitFor();
      } else if (name === "NAT e PAT") {
        await click("PAT");
        await click("Abrir conexão");
        await setSelect("Cliente", 1);
        await click("Abrir conexão");
        await click("Retorno 1");
        await bench.getByText(/Destino interno · 10.0.0.1:5000/).waitFor();
      } else if (name === "Roteamento entre VLANs") {
        await click("Testar entrega");
        await bench.getByText("Interface inativa").waitFor();
        await bench.getByRole("checkbox").first().check();
        await bench.getByRole("checkbox").last().check();
        await click("9");
        await click("Testar entrega");
        await bench.getByText(/Entrega entre VLANs/).waitFor();
      } else {
        await click("MLD · IPv6");
        await setSelect("Host 2", 1);
        await click("Enviar ao grupo");
        await bench.getByText("Receptores", { exact: true }).waitFor();
        assert.equal(
          await bench.locator(".metrics b").first().innerText(),
          "2",
        );
      }
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile overflow",
      );
      await page.setViewportSize({ width: 1366, height: 850 });
      if (
        [
          "Bellman-Ford e RIP",
          "Dijkstra e OSPF",
          "Roteamento estático",
        ].includes(name)
      ) {
        await page
          .locator(".option")
          .nth(
            name === "Dijkstra e OSPF"
              ? 0
              : name === "Roteamento estático"
                ? 1
                : 2,
          )
          .click();
        await page.fill("textarea", "Rotas calculadas e conferidas.");
        await click("Entregar atividade");
        await page
          .locator("main section")
          .filter({ hasText: name })
          .filter({ hasText: "Tentativa 10 " })
          .first()
          .getByText("Entregue · Nota 10 / 10")
          .first()
          .waitFor();
      }
    }
    console.log("Aula 06 UI OK");
    await click("Meu progresso");
    await page.getByText("Certificado de conclusão · Aula 07").waitFor();
    await click("07 TCP, UDP e QUIC");
    for (const [i, name] of [
      "Handshake e encerramento TCP",
      "Transferência confiável TCP",
      "Janela deslizante",
      "Congestionamento TCP",
      "TCP, UDP e QUIC",
      "Portas e sockets",
      "Programação de sockets",
    ].entries()) {
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".transport");
      await bench.waitFor();
      const number = bench.locator("input[type=number]");
      const range = async (k, n) =>
        bench.locator("input[type=range]").nth(k).fill(String(n));
      const answer = async (s) =>
        bench.getByPlaceholder("Sua resposta").fill(s);
      if (i === 0) {
        await range(2, 400);
        for (let j = 0; j < 9; j++) await click("Avançar");
        await answer("1401");
      }
      if (i === 1) {
        await bench.locator("select").selectOption("1");
        await range(1, 3);
        for (let j = 0; j < 9; j++) await click("Avançar");
        await answer("201");
      }
      if (i === 2) {
        await range(0, 4);
        for (let j = 0; j < 4; j++) await click("Enviar segmento");
        await click("Anunciar ACK");
        await click("Ler segmento");
        await click("Anunciar ACK");
      }
      if (i === 3) {
        await range(1, 8);
        await bench.locator("select").selectOption("2");
        await answer("6");
      }
      if (i === 4) {
        await bench.locator("select").selectOption("4");
        await click("Após recuperação");
        await click("Primeira passagem");
        assert.equal(
          await bench.locator(".tr-track").last().locator(".ok").count(),
          6,
        );
        await page.setViewportSize({ width: 1366, height: 1580 });
        await bench.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(400);
        await bench.screenshot({ path: "aula07.png" });
        await answer("6");
      }
      if (i === 5) {
        for (let j = 0; j < 3; j++) await click("Abrir conversa");
        await bench.locator("select").selectOption("2");
        await number.fill("50001");
        await click("Abrir conversa");
        await bench.locator(".tr-socket").last().click();
      }
      if (i === 6) {
        await number.first().fill("8005");
        await number.last().fill("8005");
        await bench.getByLabel("Mensagem").fill("Rede5");
        for (const call of [
          "socket S",
          "bind",
          "listen",
          "socket C",
          "connect",
          "accept",
          "send C",
          "recv S",
          "send S",
          "recv C",
          "close C",
          "close S",
        ])
          await click(call);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile overflow",
      );
      await page.setViewportSize({ width: 1366, height: 850 });
      await page
        .locator(".option")
        .nth(solutions[39 + i].choice)
        .click();
      await page.fill("textarea", "Simulação de transporte conferida.");
      await click("Entregar atividade");
      await page
        .locator("main section")
        .filter({ hasText: name })
        .filter({ hasText: "Tentativa 10 " })
        .first()
        .getByText("Entregue · Nota 10 / 10")
        .first()
        .waitFor();
      console.log(name, "OK");
    }
    console.log("Aula 07 UI OK");
    await click("Meu progresso");
    await page.getByText("Certificado de conclusão · Aula 08").waitFor();
    await click("08 DNS, Web e HTTP");
    for (const [i, name] of [
      "Resolução DNS",
      "Registros DNS",
      "Comunicação HTTP",
      "HTTP/1.1, HTTP/2 e HTTP/3",
      "CDN e cache Web",
      "Balanceamento de carga",
      "APIs REST",
    ].entries()) {
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".web-lab");
      await bench.waitFor();
      const solution = solutions[46 + i];
      const range = async (n) =>
        bench.locator("input[type=range]").first().fill(String(n));
      const select = async (n, k = 0) =>
        bench.locator("select").nth(k).selectOption(String(n));
      const fill = async (label, value) =>
        bench.getByLabel(label, { exact: true }).fill(value);
      if (!i) {
        await range(40);
        for (let j = 0; j < 7; j++) await click("Próxima etapa");
        await page.setViewportSize({ width: 1366, height: 1650 });
        await bench.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(400);
        await bench.screenshot({ path: "aula08.png" });
        await click("Concluir consulta");
        await click("Consulta completa");
        await click("Avançar um TTL");
        await click("Consulta completa");
        assert.equal(await bench.locator(".fresh").count(), 1);
      }
      if (i === 1) {
        for (let j = 0; j < 5; j++)
          await bench.locator("input").nth(j).fill(solution.values[j]);
        await click("Validar registros");
      }
      if (i === 2) {
        await select(1);
        await select(1, 1);
        await select(1, 2);
        await fill("Corpo da requisição", solution.body);
        await fill("Corpo da resposta", solution.body);
        await click("Conferir troca");
      }
      if (i === 3) {
        await select(4);
        assert.equal(await bench.locator(".w-bar").count(), 30);
      }
      if (i === 4) {
        await range(30);
        for (const city of [
          "Blumenau",
          "Blumenau",
          "São Paulo",
          "+10 s",
          "+10 s",
          "+10 s",
          "Blumenau",
        ])
          await click(city);
      }
      if (i === 5) {
        await select(1);
        for (let k = 0; k < 3; k++) await click("Enviar quatro");
      }
      if (i === 6) {
        await range(2);
        for (const [method, , body] of solution.history) {
          await select(method);
          if (body) await fill("JSON para POST e PUT", body);
          await click("Enviar requisição");
        }
        await bench
          .getByText(/404 · /)
          .first()
          .waitFor();
      }
      if (solution.answer)
        await bench.getByPlaceholder("Sua resposta").fill(solution.answer);
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile overflow",
      );
      await page.setViewportSize({ width: 1366, height: 850 });
      await page.locator(".option").nth(solution.choice).click();
      await page.fill(
        "textarea",
        "Atividade da camada de aplicação conferida.",
      );
      await click("Entregar atividade");
      await page
        .locator("main section")
        .filter({ hasText: name })
        .filter({ hasText: "Tentativa 10 " })
        .first()
        .getByText("Entregue · Nota 10 / 10")
        .first()
        .waitFor();
      console.log(name, "OK");
    }
    console.log("Aula 08 UI OK");
  }
  for (const [number, short, , start, end] of [
    [
      "09",
      "Serviços de rede",
      "Arquivos, correio eletrônico e gerenciamento de redes",
      53,
      59,
    ],
    [
      "10",
      "Multimídia e QoS",
      "Comunicação multimídia, tempo real e QoS",
      59,
      65,
    ],
    ["11", "Criptografia e TLS", "Criptografia e comunicações seguras", 65, 73],
    [
      "12",
      "Segurança de redes",
      "Ameaças, defesa e proteção de infraestruturas",
      73,
      82,
    ],
  ]) {
    await click("Meu progresso");
    await page.getByText("Certificado de conclusão · Aula " + number).waitFor();
    await click(number + " " + short);
    for (let lab = start; lab < end; lab++) {
      const k = lab - 53,
        name = models.exercises[k].title,
        solution = solutions[lab];
      console.log("UI", lab + 1, name);
      await click(name);
      await click("Iniciar tentativa");
      const bench = page.locator(".advanced");
      await bench.waitFor();
      await bench.locator("input[type=range]").fill(String(solution.amount));
      for (const [j, v] of solution.config.entries())
        await bench.locator("select").nth(j).selectOption(String(v));
      await click("Avançar");
      await click(
        models.isCrypto(k) ? "Executar operação" : "Executar cenário",
      );
      await bench
        .getByText(/Concluído · /)
        .first()
        .waitFor();
      if (k === 18)
        assert.equal(
          await bench.locator(".adv-flight span").count(),
          solution.step,
        );
      if (k === 5)
        assert.ok(
          await bench
            .locator(".adv-chart svg")
            .evaluate((svg) =>
              [...svg.querySelectorAll("text")].every(
                (t) => t.getBBox().x >= svg.viewBox.baseVal.x,
              ),
            ),
        );
      if ([5, 9, 18, 20].includes(k)) {
        await page.setViewportSize({ width: 1366, height: 1800 });
        await bench.evaluate((el) => el.scrollIntoView({ block: "center" }));
        await page.waitForTimeout(400);
        await bench.screenshot({ path: "aula" + number + ".png" });
      }
      await bench.getByPlaceholder("Sua resposta").fill(solution.answer);
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " mobile overflow",
      );
      await page.setViewportSize({ width: 1366, height: 850 });
      await page.locator(".option").nth(solution.choice).click();
      await page.fill("textarea", "Atividade concluída com dados fictícios.");
      await click("Entregar atividade");
      await page
        .locator("main section")
        .filter({ hasText: name })
        .filter({ hasText: "Tentativa 10 " })
        .first()
        .getByText("Entregue · Nota 10 / 10")
        .first()
        .waitFor();
    }
    console.log("Aula " + number + " UI OK");
  }
  await click("Sair");
  await page.fill("[name=login]", "admin");
  await page.fill("[name=password]", secret);
  await click("Entrar");
  await page.getByLabel("Turma", { exact: true }).selectOption(gid);
  await click("Configurar atividades");
  const editor = page
    .locator("main section")
    .filter({ hasText: "Salvar configuração" })
    .first();
  const labPicker = editor.locator("select").first();
  const target = editor.getByLabel(/Parâmetro do desafio/);
  for (const i of [11, 22, 33]) {
    await labPicker.selectOption(String(i));
    await target.fill("");
    await editor.getByText("Escolha um parâmetro inteiro de 2 a 8.").waitFor();
    await target.fill("9");
    assert.ok(await target.evaluate((el) => !el.checkValidity()));
    await target.fill("8");
    assert.equal(
      await editor.getByText("Escolha um parâmetro inteiro de 2 a 8.").count(),
      0,
    );
  }
  await labPicker.selectOption("0");
  await click("Salvar configuração");
  await page.getByText("Configuração salva.").waitFor();
  await click("Resultados");
  const filterLab = page.getByLabel("Filtrar atividade", { exact: true });
  await filterLab.selectOption("0");
  assert.equal(await page.locator("main table thead th").count(), 3);
  await filterLab.selectOption("81");
  assert.equal(
    await page.locator("main table thead th").nth(1).innerText(),
    "82",
  );
  await filterLab.selectOption("");
  assert.equal(await page.locator("main table thead th").count(), 84);
  const dl = page.waitForEvent("download");
  await click("Excel");
  assert.equal((await dl).suggestedFilename(), "RedesLAB.xlsx");
  assert.deepEqual(errors, []);
  console.log("UI OK");
} finally {
  await browser.close();
}
