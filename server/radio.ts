export const bands = ["2,4 GHz", "5 GHz", "6 GHz"];
export const frequencies = [2.4, 5, 6];
export const materials = ["Divisória", "Alvenaria", "Concreto"];
export const penalties = [3, 6, 12];
export const ids = (n: number) => Array.from({ length: n }, (_, i) => i);
export const divider = [16, 0, 16, 20, 2];
export const defaultWalls = [
  divider,
  [0, 7, 6, 7, 1],
  [8, 7, 16, 7, 1],
  [9, 0, 9, 7, 0],
  [24, 0, 24, 9, 1],
  [24, 11, 24, 20, 1],
  [16, 13, 20, 13, 0],
  [22, 13, 24, 13, 0],
  [0, 14, 9, 14, 1],
  [11, 14, 16, 14, 1],
];
// Interseção paramétrica do raio com o segmento de parede.
function crosses(
  x: number,
  y: number,
  a: number,
  b: number,
  [u, v, w, z]: number[],
) {
  const dx = a - x,
    dy = b - y,
    sx = w - u,
    sy = z - v,
    det = dx * sy - dy * sx;
  if (!det) return false;
  const t = ((u - x) * sy - (v - y) * sx) / det;
  const k = ((u - x) * dy - (v - y) * dx) / det;
  return t > 0 && t < 1 && k >= 0 && k <= 1;
}
export function received(
  ap: number[],
  x: number,
  y: number,
  walls: number[][],
) {
  const [a, b, power, band] = ap;
  const d = Math.max(1, Math.hypot(x - a, y - b));
  let loss = 0;
  for (const w of walls) if (crosses(a, b, x, y, w)) loss += penalties[w[4]];
  return (
    power -
    20 * Math.log10((4 * Math.PI * frequencies[band]) / 0.3) -
    30 * Math.log10(d) -
    loss
  );
}
export function sample(
  aps: number[][],
  walls: number[][],
  x: number,
  y: number,
) {
  return Math.max(...aps.map((ap) => received(ap, x, y, walls)));
}
export function coverage(aps: number[][], walls: number[][]) {
  let count = 0;
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 20; j++)
      if (sample(aps, walls, i + 0.5, j + 0.5) >= -60) count++;
  return (count / 640) * 100;
}
export const targetCoverage = (t: number) => 76 + 2 * t;
// Subconjuntos de espectro ilustrativos. A largura indica o bloco ocupado.
export function channels(band: number, width: number) {
  if (band === 0)
    return ids(width === 20 ? 11 : 7).map((i) => ({
      ch: i + (width === 20 ? 1 : 3),
      mhz: 2412 + i * 5 + (width === 20 ? 0 : 10),
    }));
  const base = band === 1 ? 36 : 1,
    step = width / 5;
  return ids((band === 1 ? 160 : 240) / width).map((i) => {
    const ch = base + i * step + (step - 4) / 2;
    return { ch, mhz: (band === 1 ? 5000 : 5950) + 5 * ch };
  });
}
export function overlaps(band: number, nets: number[][]) {
  const blocks = nets.map(([idx, width]) => {
    const c = channels(band, width)[idx]?.mhz;
    return [c - width / 2, c + width / 2];
  });
  return [
    [0, 1],
    [0, 2],
    [1, 2],
  ].map(([i, j]) =>
    Math.max(
      0,
      Math.min(blocks[i][1], blocks[j][1]) -
        Math.max(blocks[i][0], blocks[j][0]),
    ),
  );
}
export function contention(
  a: number,
  b: number,
  hidden: boolean,
  rts: boolean,
) {
  const aFirst = a <= b,
    start = Math.min(a, b),
    gap = Math.abs(a - b),
    winner = aFirst ? 0 : 1;
  const rows: string[][] = [[], []];
  function add(i: number, v: string, n: number) {
    for (let j = 0; j < n; j++) rows[i].push(v);
  }
  for (const i of [0, 1]) {
    add(i, "DIFS", 2);
    add(i, "BO", start);
  }
  const phases = rts
    ? ["RTS", "CTS", "DATA", "DATA", "DATA", "DATA", "ACK"]
    : ["DATA", "DATA", "DATA", "DATA", "ACK"];
  const hit = gap === 0 || (hidden && !rts && gap < 4);
  if (hit) {
    const len = rts ? 1 : 4;
    add(winner, rts ? "RTS" : "DATA", len);
    add(1 - winner, "BO", gap);
    add(1 - winner, rts ? "RTS" : "DATA", len);
    const end = Math.max(...rows.map((r) => r.length));
    for (const r of rows) while (r.length < end) r.push("Espera");
    for (let i = 2 + start + gap; i < Math.min(end, 2 + start + len); i++)
      rows[0][i] = rows[1][i] = "Colisão";
    return { rows, hit, delivered: 0, winner };
  }
  const used = hidden ? (rts ? 1 : 4) : 0;
  rows[winner].push(...phases);
  add(1 - winner, "BO", used);
  add(1 - winner, "Pausa", phases.length - used);
  add(1 - winner, "DIFS", 2);
  add(1 - winner, "BO", gap - used);
  rows[1 - winner].push(...phases);
  while (rows[winner].length < rows[1 - winner].length)
    rows[winner].push("Espera");
  return { rows, hit, delivered: 2, winner };
}
export function allocation(clients: number, units: number, streams: number) {
  const capacity = units * streams;
  return ids(Math.ceil(clients / capacity)).map((round) =>
    ids(streams).map((s) =>
      ids(units).map((u) => {
        const id = round * capacity + s * units + u;
        return id < clients ? id + 1 : 0;
      }),
    ),
  );
}
export const plans = [
  ["xDSL", 30, 5, 35, 1],
  ["HFC / DOCSIS", 500, 50, 24, 3],
  ["FTTH / GPON", 900, 500, 9, 4],
  ["FTTH / XGS-PON", 2000, 2000, 6, 7],
  ["4G", 45, 12, 50, 2],
  ["5G móvel", 350, 70, 19, 5],
  ["FWA", 180, 40, 28, 3],
  ["Satélite LEO", 130, 20, 60, 6],
  ["Satélite GEO", 50, 10, 620, 4],
] as const;
export const scenarios = [
  ["Escritório com videoconferências", 120, 30, 30, [0, 1, 2, 3]],
  ["Produtora com envio de vídeos", 400, 300, 20, [1, 2, 3, 6]],
  ["Campus com replicação de dados", 1000, 1000, 12, [1, 2, 3]],
  ["Equipe móvel com coleta de dados", 25, 5, 80, [4, 5]],
  ["Reportagem ao vivo em movimento", 150, 25, 30, [4, 5]],
  ["Sítio sem cabeamento", 100, 25, 40, [4, 6, 7, 8]],
  ["Base remota sem cobertura terrestre", 70, 10, 100, [7, 8]],
] as const;
export function meets(t: number, i: number) {
  const [, down, up, ms, available] = scenarios[t - 2];
  const p = plans[i];
  return (
    (available as readonly number[]).includes(i) &&
    p[1] >= down &&
    p[2] >= up &&
    p[3] <= ms
  );
}
export function route(
  positions: number[],
  threshold: number,
  margin: number,
  power: number,
) {
  let current = 0;
  return positions.map((pos, i) => {
    const signals = [5, 55].map((a) => received([a, 0, power, 1], pos, 0, []));
    if (i === 0) current = signals[1] > signals[0] ? 1 : 0;
    const previous = current;
    if (
      signals[current] < threshold &&
      signals[1 - current] - signals[current] >= margin
    )
      current = 1 - current;
    return { pos, current, signals, changed: previous !== current };
  });
}
