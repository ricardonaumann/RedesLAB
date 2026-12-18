import { seq, parse4, subnet } from "./ip";
export const routers = ["A", "B", "C", "D", "E", "F"];
export const links = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
  [1, 2],
  [3, 4],
  [1, 4],
];
export const ripPair = (t: number) =>
  [
    [0, 1],
    [0, 5],
    [0, 3],
    [2, 4],
    [3, 5],
    [2, 5],
    [1, 2],
  ][t - 2];
export const initialCosts = [3, 6, 2, 3, 2, 2, 4, 3, 6];
export const edgeName = (i: number) =>
  links[i].map((v) => routers[v]).join("–");
export const unreachable = Number.POSITIVE_INFINITY;
export const pathText = (p: number[]) =>
  p.length ? p.map((v) => routers[v]).join(" → ") : "Sem rota";
export const neighbors = (v: number, cost: number[]) =>
  links.flatMap(([a, b], i) =>
    cost[i] > 0 && (a === v || b === v)
      ? [{ to: a === v ? b : a, weight: cost[i], edge: i }]
      : [],
  );
export function shortest(cost: number[], source: number) {
  const dist = routers.map(() => unreachable),
    paths = routers.map(() => [] as number[]),
    done: number[] = [];
  dist[source] = 0;
  paths[source] = [source];
  const snapshot = (active: number, changed: number[]) => ({
    active,
    changed,
    done: [...done],
    dist: [...dist],
    paths: paths.map((p) => [...p]),
  });
  const steps = [snapshot(-1, [])];
  for (;;) {
    const v = seq(6)
      .filter((i) => !done.includes(i) && Number.isFinite(dist[i]))
      .sort((a, b) => dist[a] - dist[b] || a - b)[0];
    if (v === undefined) return steps;
    done.push(v);
    const changed: number[] = [];
    for (const { to, weight } of neighbors(v, cost)) {
      const candidate = dist[v] + weight;
      if (candidate < dist[to]) {
        dist[to] = candidate;
        paths[to] = [...paths[v], to];
        changed.push(to);
      }
    }
    steps.push(snapshot(v, changed));
  }
}
// Cada rodada usa apenas o vetor anterior dos vizinhos. Métrica 16 significa inalcançável.
export function vectors(cost: number[]) {
  let dist = seq(6).map((i) =>
    seq(6).map((j) => (i === j ? 0 : (16 as number))),
  );
  let paths = seq(6).map((i) =>
    seq(6).map((j) => (i === j ? [i] : ([] as number[]))),
  );
  const steps = [{ dist, paths, changes: [] as number[][] }];
  for (let round = 1; round <= 6; round++) {
    const next = dist.map((row) => [...row]),
      routes = paths.map((row) => [...row]),
      changes: number[][] = [];
    for (const i of seq(6))
      for (const j of seq(6)) {
        for (const { to } of neighbors(i, cost)) {
          const candidate = 1 + dist[to][j];
          if (candidate < next[i][j]) {
            next[i][j] = candidate;
            routes[i][j] = [i, ...paths[to][j]];
          }
        }
        if (next[i][j] !== dist[i][j]) changes.push([i, j]);
      }
    dist = next;
    paths = routes;
    steps.push({ dist, paths, changes });
    if (!changes.length) break;
  }
  return steps;
}
export function match(ip: string, cidr: string) {
  const [base, p] = cidr.split("/");
  const n = parse4(ip),
    s = subnet(base, Number(p));
  return !!s && n !== null && s.start <= n && n <= s.end;
}
export function bestRoute(ip: string, table: string[]) {
  return (
    table
      .map((prefix, index) => ({ prefix, index }))
      .filter((r) => match(ip, r.prefix))
      .sort(
        (a, b) =>
          Number(b.prefix.split("/")[1]) - Number(a.prefix.split("/")[1]),
      )[0]?.index ?? -1
  );
}
export const routeTable = [
  "0.0.0.0/0",
  "10.0.0.0/8",
  "10.20.0.0/16",
  "10.20.30.0/24",
  "10.20.30.128/25",
];
export const targets = [
  "10.20.30.150",
  "10.20.30.40",
  "10.20.1.40",
  "10.1.1.20",
  "198.51.100.10",
];
export const gateway = [
  "R2 • padrão",
  "R2 • rede corporativa",
  "R2 • campus",
  "R2 • departamento",
  "R2 • laboratório",
];
export function forwarding(ttl: number, dest: number) {
  const selected = bestRoute(targets[dest], routeTable);
  const path = ["PC A", "R1", "R2", "R3", "PC B"];
  const mac = (v: number) => "02:00:00:00:00:" + String(v).padStart(2, "0");
  const frames = seq(Math.min(ttl, 4)).map((i) => ({
    from: path[i],
    to: path[i + 1],
    ttl: ttl - i,
    src: mac(2 * i + 1),
    dst: mac(2 * i + 2),
  }));
  return { frames, selected, delivered: ttl > 3 };
}
export const staticEdges = [
  [0, 1],
  [1, 2],
  [0, 2],
];
export const lan = (i: number, t: number) =>
  "10." + t + "." + (i + 1) + ".0/24";
export function nextHop(i: number, j: number) {
  const pair = staticEdges.findIndex(
    ([a, b]) => a === Math.min(i, j) && b === Math.max(i, j),
  );
  return "192.0.2." + (pair * 4 + (j > i ? 2 : 1));
}
export function trace(
  from: number,
  to: number,
  t: number,
  up: boolean[],
  routes: number[][],
) {
  const path = [from],
    dest = lan(to, t).replace(".0/24", ".10");
  let reason = "Entregue";
  while (path.at(-1) !== to) {
    const current = path.at(-1);
    const candidates = routes.filter(([v]) => v === current);
    const selected = bestRoute(
      dest,
      candidates.map(([, d]) => (d === 3 ? "0.0.0.0/0" : lan(d, t))),
    );
    if (selected < 0) {
      reason = "Sem rota em R" + (current + 1);
      break;
    }
    const hop = candidates[selected][2];
    if (
      !staticEdges.some(
        ([a, b], i) =>
          up[i] && a === Math.min(current, hop) && b === Math.max(current, hop),
      )
    ) {
      reason = "Próximo salto indisponível em R" + (current + 1);
      break;
    }
    path.push(hop);
    if (path.slice(0, -1).includes(hop)) {
      reason = "Loop em R" + (hop + 1);
      break;
    }
  }
  return { path, reason, ok: reason === "Entregue" };
}
export const asPaths = [
  [64501, 64504, 64510],
  [64502, 64510],
  [64503, 64505, 64506, 64510],
];
export function bgp(prefs: number[], enabled: boolean[], loop: boolean[]) {
  const paths = asPaths.map((a, i) =>
    loop[i] ? [a[0], 64500, ...a.slice(1)] : a,
  );
  const valid = seq(3).filter((i) => enabled[i] && !paths[i].includes(64500));
  valid.sort(
    (a, b) => prefs[b] - prefs[a] || paths[a].length - paths[b].length || a - b,
  );
  return { paths, best: valid[0] ?? -1 };
}
export function translations(events: number[][], pat: boolean) {
  const map: {
    host: number;
    port: number;
    external: string;
    mapped: number;
  }[] = [];
  for (const [host, port] of events) {
    if (map.some((m) => m.host === host && m.port === port)) continue;
    const hosts = [...new Set(map.map((m) => m.host))];
    if (!hosts.includes(host)) hosts.push(host);
    const slot = hosts.indexOf(host);
    if (!pat && slot >= 2) continue;
    map.push({
      host,
      port,
      external: "203.0.113." + (pat ? 10 : 10 + slot),
      mapped: pat ? 40000 + map.length : port,
    });
  }
  return map;
}
export function interVlan(x: any) {
  const { left, right, ga, gb, mode, allowed, ports } = x;
  if (left === right) return "Mesmo segmento";
  if (ga !== left || gb !== right) return "Gateway incorreto";
  if (!ports[0] || !ports[1]) return "Interface inativa";
  if (mode === 0 && (!allowed.includes(left) || !allowed.includes(right)))
    return "VLAN ausente no trunk";
  if (mode === 1 && !x.routing) return "Roteamento de camada 3 desativado";
  return "Entrega entre VLANs";
}
export function multicast(groups: number[], group: number) {
  const receivers = seq(8).filter((i) => groups[i] === group);
  const branches = [...new Set(receivers.map((i) => Math.floor(i / 2)))];
  const regions = [...new Set(branches.map((i) => Math.floor(i / 2)))];
  return {
    receivers,
    branches,
    regions,
    copies: regions.length + branches.length + receivers.length,
  };
}
