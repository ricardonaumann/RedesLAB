// Modelos determinísticos compartilhados pela bancada e pela avaliação.
export const hex = (n: number, width = 2) =>
  n.toString(16).toUpperCase().padStart(width, "0");
export const mac = (i: number) => "02:00:00:00:00:" + hex(i + 1);
export const broadcast = "FF:FF:FF:FF:FF:FF";
export const macPattern = /^([0-9A-F]{2}:){5}[0-9A-F]{2}$/i;
export function addressKind(s: string) {
  if (!macPattern.test(s)) return "Inválido";
  if (s.toUpperCase() === broadcast) return "Broadcast";
  return parseInt(s, 16) & 1 ? "Multicast" : "Unicast";
}
export function crc32(bytes: number[]) {
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc ^= b;
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}
export function frame(x: any) {
  const payload = Array.from(new TextEncoder().encode(x.payload));
  const pad = Math.max(0, 46 - payload.length);
  const header = (
    x.dst +
    ":" +
    x.src +
    ":" +
    x.type.slice(0, 2) +
    ":" +
    x.type.slice(2)
  )
    .split(":")
    .map((s) => parseInt(s, 16));
  const bytes = [...header, ...payload, ...Array(pad).fill(0)];
  const fcs = crc32(bytes);
  const wire = [0, 8, 16, 24].map((shift) => (fcs >>> shift) & 255);
  return { pad, length: bytes.length + 4, payload, fcs, wire, bytes };
}
export function detection(bits: string) {
  let crc = 0;
  const bytes = [parseInt(bits.slice(0, 8), 2), parseInt(bits.slice(8), 2)];
  for (const b of bytes) {
    crc ^= b;
    for (let j = 0; j < 8; j++) crc = ((crc << 1) ^ (crc & 128 ? 7 : 0)) & 255;
  }
  const sum = bytes[0] + bytes[1];
  return [
    (bits.split("1").length - 1) & 1,
    255 - ((sum & 255) + (sum >> 8)),
    crc,
  ];
}
export const station = (i: number) =>
  i === 9 ? "Broadcast" : String.fromCharCode(65 + i);
export const port = (i: number) => (i === 8 ? 1 : i + 1);
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export function switching(events: number[][]) {
  const table = new Map<number, number>();
  const log = events.map(([from, to]) => {
    const input = port(from);
    table.set(from, input);
    const dest = table.get(to);
    const outputs =
      dest === input
        ? []
        : dest
          ? [dest]
          : seq(8)
              .map((j) => j + 1)
              .filter((j) => j !== input);
    const result =
      dest === input
        ? "Filtragem"
        : dest
          ? "Unicast conhecido"
          : to === 9
            ? "Broadcast"
            : "Flooding";
    return { from, to, input, outputs, result };
  });
  return { table, log, last: log.at(-1) };
}
export function vlanTest(x: any, a: number, b: number) {
  const id = x.access[a],
    cross = Math.floor(a / 2) !== Math.floor(b / 2);
  if (a === b) return "Escolha equipamentos diferentes";
  if (cross && (!x.trunks[0] || !x.trunks[1]))
    return "O enlace exige trunk nas duas pontas";
  if (cross && !x.allowed.includes(id))
    return "VLAN " + id + " ausente da lista permitida";
  if (id !== x.access[b])
    return "VLANs diferentes · seria necessário roteamento";
  return "Entregue";
}
export const edges = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [0, 2],
  [1, 3],
];
export const edgeName = (i: number) =>
  edges[i].map((j) => "S" + (j + 1)).join("–");
export function tree(priority: number[], cost: number[], down: number[]) {
  const rank = (i: number) => priority[i] * 10 + i;
  const order = seq(4).sort((a, b) => rank(a) - rank(b));
  const dist = seq(4).map(() => Infinity),
    roots = seq(4).map(() => -1);
  const active = seq(edges.length).filter((i) => !down.includes(i));
  // A menor BID de cada componente vence. Custos positivos e portas simples.
  const elected: number[] = [];
  for (const r of order) {
    if (Number.isFinite(dist[r])) continue;
    elected.push(r);
    dist[r] = 0;
    for (let round = 0; round < 3; round++)
      for (const i of active) {
        const [a, b] = edges[i],
          d = cost[i];
        dist[a] = Math.min(dist[a], dist[b] + d);
        dist[b] = Math.min(dist[b], dist[a] + d);
      }
  }
  for (const v of order) {
    const candidates = active.filter(
      (i) =>
        edges[i].includes(v) &&
        dist[edges[i][0] + edges[i][1] - v] + cost[i] === dist[v],
    );
    candidates.sort(
      (a, b) =>
        rank(edges[a][0] + edges[a][1] - v) -
        rank(edges[b][0] + edges[b][1] - v),
    );
    roots[v] = candidates[0] ?? -1;
  }
  const roles = edges.map(([a, b], i) => {
    const designated =
      dist[a] < dist[b] || (dist[a] === dist[b] && rank(a) < rank(b)) ? a : b;
    return [a, b].map((v) =>
      down.includes(i)
        ? "Fora"
        : v === designated
          ? "Designada"
          : roots[v] === i
            ? "Raiz"
            : "Alternativa",
    );
  });
  return {
    elected,
    dist,
    roles,
    blocked: active.filter((i) => roles[i].includes("Alternativa")),
    forward: active.filter((i) => !roles[i].includes("Alternativa")),
  };
}
export function collision(offset: number, delay: number, switched: boolean) {
  if (switched)
    return {
      collision: false,
      startB: offset,
      end: Math.max(0, offset) + 20,
      wait: 0,
    };
  const hit = offset < delay;
  const startB = hit ? offset : Math.max(offset, 20 + delay);
  return {
    collision: hit,
    startB,
    end: hit ? offset + delay : Math.max(20, startB + 20),
    wait: startB - offset,
  };
}
