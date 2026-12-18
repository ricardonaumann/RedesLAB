import { ipv6 } from "./ip";
// Simulações locais da camada de aplicação. O relógio avança por comandos.
export const nodes = ["Cliente", "Resolvedor", "Raiz", ".test", "Autoritativo"];
export function dns(site: number, ttl: number, actions: number[]) {
  const host = ["www.redes.test", "www.campus.test", "www.lab.test"][site],
    zone = host.slice(4),
    ip = "192.0.2." + (10 + site);
  const path: [number, number, string][] = [
    [0, 1, "Consulta recursiva pelo A de " + host],
    [1, 2, "Consulta iterativa à raiz pelo nome completo"],
    [2, 1, "Delegação para os servidores de .test"],
    [1, 3, "Consulta iterativa ao servidor de .test"],
    [3, 1, "Delegação para ns1." + zone],
    [1, 4, "Consulta pelo registro A de " + host],
    [4, 1, "Resposta autoritativa · " + ip + " · TTL " + ttl + " s"],
    [1, 0, "Resposta ao cliente · " + ip],
  ];
  let now = 0,
    expiry = 0,
    step = 0,
    requests = 0,
    hit = false;
  const results: string[] = [],
    trace: typeof path = [];
  for (const action of actions) {
    if (action !== 0) {
      if (step) return null;
      now += action === 1 ? 10 : ttl;
      continue;
    }
    if (!step) {
      hit = now < expiry;
      trace.length = 0;
    }
    const event = hit && step === 1 ? path[7] : path[step];
    trace.push(event);
    if (event[0] === 1 && event[1] > 1) requests++;
    if (event[0] === 4) expiry = now + ttl;
    step++;
    if (step === (hit ? 2 : 8)) {
      results.push(hit ? "HIT" : "MISS");
      step = 0;
    }
  }
  return {
    host,
    ip,
    now,
    remaining: Math.max(0, expiry - now),
    step,
    requests,
    results,
    trace,
    hit,
  };
}
export const records = [
  ["app", "A", "IPv4 do servidor Web"],
  ["app", "AAAA", "IPv6 do servidor Web"],
  ["www", "CNAME", "Alias do servidor Web"],
  ["@", "MX", "Prioridade e destino de correio"],
  ["@", "TXT", "Texto de verificação"],
  ["@", "NS", "Servidor de nomes"],
  ["@", "SOA", "Autoridade e temporizadores"],
  ["IP reverso", "PTR", "Nome canônico do servidor Web"],
];
export function zone(t: number) {
  return [
    "192.0.2." + t,
    "2001:db8::" + t,
    "app.redes.test.",
    "10 mail.redes.test.",
    "turma=" + t,
    "ns1.redes.test.",
    "ns1.redes.test. admin.redes.test. 1 3600 600 86400 60",
    "app.redes.test.",
  ];
}
export function checks(values: string[], t: number) {
  return zone(t).map((v, i) =>
    i === 1
      ? ipv6(values[i].trim(), 128)?.canonical === v
      : i === 4
        ? v === values[i].trim()
        : v === values[i].trim().toLowerCase().replace(/\s+/g, " "),
  );
}
export const methods = ["GET", "POST", "PUT", "DELETE"];
export const statuses = [200, 201, 204, 400, 404, 405, 415];
export const reasons = [
  "OK",
  "Created",
  "No Content",
  "Bad Request",
  "Not Found",
  "Method Not Allowed",
  "Unsupported Media Type",
];
export function payload(body: string) {
  try {
    const obj = JSON.parse(body);
    return obj &&
      typeof obj.nome === "string" &&
      obj.nome.trim() &&
      obj.nome.length <= 32
      ? obj.nome
      : null;
  } catch {
    return null;
  }
}
export function http(x: {
  method: number;
  path: string;
  host: string;
  type: number;
  body: string;
}) {
  if (x.host.trim().toLowerCase() !== "api.redes.test") return 400;
  if (x.path !== "/turmas") return 404;
  if (!x.method) return 200;
  if (x.method !== 1) return 405;
  if (x.type !== 1) return 415;
  return payload(x.body) ? 201 : 400;
}
// Cada objeto ocupa um pacote. As conexões já estão abertas.
export function waterfall(
  count: number,
  rtt: number,
  lanes: number,
  loss: number,
) {
  return ["HTTP/1.1", "HTTP/2", "HTTP/3"].map((name, k) => {
    const sockets = k === 0 ? Math.min(count, lanes) : 1;
    const rows: { start: number; end: number; ready: number; lane: number }[] =
      [];
    let blocked = 0;
    for (let i = 0; i < count; i++) {
      const start = k ? 0 : (rows[i - lanes]?.end ?? 0);
      const ready = start + rtt + (k ? i : 0) * 5;
      const arrival = ready + (i + 1 === loss ? rtt : 0);
      if (k === 1) blocked = Math.max(blocked, arrival);
      rows.push({
        start,
        ready,
        end: k === 1 ? blocked : arrival,
        lane: (i % sockets) + 1,
      });
    }
    return {
      name,
      sockets,
      rows,
      total: Math.max(...rows.map((r) => r.end)),
      early: rows.filter((r) => r.end <= rtt + 5 * (count - 1)).length,
    };
  });
}
export const edges = ["Blumenau", "São Paulo", "Lisboa"];
export const delays = [8, 24, 160];
export function cdn(ttl: number, actions: number[]) {
  let now = 0,
    origin = 0,
    total = 0;
  const outcomes: string[] = [];
  const until = [0, 0, 0],
    log: string[] = [];
  for (const a of actions) {
    if (a === 3) {
      now += 10;
      log.push("Relógio · " + now + " s");
      continue;
    }
    const hit = until[a] > now,
      ms = delays[a] + (hit ? 0 : 100);
    if (!hit) {
      origin++;
      until[a] = now + ttl;
    }
    outcomes.push(hit ? "HIT" : "MISS");
    total += ms;
    log.push(edges[a] + " · " + (hit ? "HIT" : "MISS") + " · " + ms + " ms");
  }
  return {
    origin,
    total,
    log,
    outcomes,
    remaining: until.map((v) => Math.max(0, v - now)),
    hits: actions.filter((a) => a !== 3).length - origin,
  };
}
export const durations = [8, 4, 2];
export const strategies = [
  "Round Robin",
  "Menos conexões",
  "Round Robin ponderado",
];
export function balance(mode: number, down: number, count: number) {
  const active = [0, 0, 0],
    totals = [0, 0, 0],
    jobs: { id: number; end: number }[] = [];
  const cycle = (mode === 2 ? [0, 0, 1, 2] : [0, 1, 2]).filter(
    (id) => id + 1 !== down,
  );
  for (let i = 0; i < count; i++) {
    for (const job of jobs) if (job.end === i) active[job.id]--;
    const id =
      mode === 1
        ? cycle.reduce((a, b) => (active[a] <= active[b] ? a : b))
        : cycle[i % cycle.length];
    active[id]++;
    totals[id]++;
    jobs.push({ id, end: i + durations[id] });
  }
  return { active, totals, jobs };
}
export type Request = [number, number, string];
export function rest(history: Request[]) {
  const db = new Map<number, string>();
  return history.map(([method, id, body]) => {
    const nome = payload(body),
      before = db.get(id);
    let status = 200,
      data = before;
    if (method === 1) {
      if (before) status = 409;
      else if (!nome) status = 400;
      else {
        status = 201;
        db.set(id, nome);
        data = nome;
      }
    } else if (!before) status = 404;
    else if (method === 2) {
      if (!nome) status = 400;
      else {
        db.set(id, nome);
        data = nome;
      }
    } else if (method === 3) {
      db.delete(id);
      status = 204;
    }
    return {
      method,
      id,
      status,
      json:
        status === 204
          ? ""
          : JSON.stringify(
              status >= 400
                ? {
                    erro:
                      status === 404
                        ? "Não encontrado"
                        : status === 409
                          ? "ID já existe"
                          : "Nome inválido",
                  }
                : { id, nome: data },
            ),
    };
  });
}
