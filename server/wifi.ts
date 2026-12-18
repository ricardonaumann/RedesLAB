import { z } from "zod";
import {
  allocation,
  channels,
  contention,
  coverage,
  divider,
  meets,
  overlaps,
  plans,
  route,
  targetCoverage,
} from "./radio";
const int = (min: number, max: number) => z.int().min(min).max(max);
const x = int(0, 32),
  y = int(0, 20),
  band = int(0, 2),
  power = int(5, 30);
const width = z.union([z.literal(20), z.literal(40), z.literal(80)]);
const flag = z.boolean(),
  bo = int(0, 12);
export const radioSchemas = [
  {
    aps: z
      .array(z.tuple([int(1, 31), int(1, 19), power, band]))
      .min(1)
      .max(4),
    walls: z.array(z.tuple([x, y, x, y, int(0, 2)])).max(24),
    probe: z.tuple([x, y]),
  },
  { band, nets: z.array(z.tuple([int(0, 11), width, power])).length(3) },
  {
    a: bo,
    b: bo,
    hidden: flag,
    rts: flag,
    step: int(0, 36),
    runs: z.array(z.tuple([bo, bo, flag, flag])).max(10),
  },
  {
    clients: int(2, 8),
    units: int(1, 4),
    streams: int(1, 4),
    answer: z.string().max(3),
  },
  { plan: int(0, 8), compare: z.array(int(0, 8)).max(9) },
  {
    positions: z.array(int(0, 60)).min(1).max(121),
    threshold: int(-85, -50),
    margin: int(1, 12),
    power,
  },
];
export const radioQuestions = [
  [
    "Com distância e frequência fixas, o que faz uma parede com perda de 6 dB?",
    "Aumenta o RSSI em 6 dB",
    "Reduz o nível recebido em 6 dB",
    "Reduz a frequência em 6 MHz",
    1,
  ],
  [
    "Ao dobrar a largura de cada canal em uma faixa fixa, o que tende a ocorrer?",
    "Cabem mais canais independentes",
    "O alcance sempre dobra",
    "Cabem menos canais sem sobreposição",
    2,
  ],
  [
    "O que ocorre com o contador de backoff quando a estação percebe o meio ocupado?",
    "A contagem é suspensa",
    "Ele sempre volta a zero",
    "A estação transmite imediatamente",
    0,
  ],
  [
    "Quais recursos separam usuários em OFDMA e MU-MIMO, respectivamente?",
    "Potência e tempo",
    "Frequência e espaço",
    "SSID e BSSID",
    1,
  ],
  [
    "Qual métrica limita diretamente o envio de arquivos do usuário à nuvem?",
    "Taxa de download",
    "Nome do provedor",
    "Taxa de upload",
    2,
  ],
  [
    "Na política simulada, o que a margem de troca procura evitar?",
    "Trocas repetidas entre APs com sinais semelhantes",
    "Compartilhamento do SSID",
    "Uso de criptografia",
    0,
  ],
];
export function radioGrade(i: number, x: any, t: number) {
  switch (i) {
    case 0:
      return (
        x.aps?.length === 2 &&
        x.walls?.some(
          (w) =>
            w.every((v, j) => v === divider[j]) ||
            w.every((v, j) => v === [16, 20, 16, 0, 2][j]),
        ) &&
        x.aps.every((ap) => ap[3] === 1 && ap[2] <= 18) &&
        x.aps.some((a) => a[0] < 16) &&
        x.aps.some((a) => a[0] > 16) &&
        coverage(x.aps, x.walls) >= targetCoverage(t)
      );
    case 1:
      return (
        x.band === (t - 2) % 3 &&
        !!x.nets &&
        x.nets.every(
          ([idx, w, p]) =>
            w === (x.band ? 40 : 20) &&
            !!channels(x.band, w)[idx] &&
            p === 10 + t,
        ) &&
        overlaps(x.band, x.nets).every((v) => v === 0)
      );
    case 2:
      return [true, false].every((protectedMode) =>
        x.runs?.some(
          ([a, b, h, r]) =>
            a === t &&
            b === t + 2 &&
            h &&
            r === protectedMode &&
            contention(a, b, h, r).hit !== r,
        ),
      );
    case 3:
      return (
        x.clients === t &&
        x.streams === 2 &&
        x.units === Math.ceil(t / 2) &&
        allocation(t, x.units, x.streams).length === 1 &&
        /^[0-9]+$/.test(x.answer) &&
        Number(x.answer) === 2 * x.units - t
      );
    case 4:
      return (
        x.compare?.includes(x.plan) &&
        new Set(x.compare).size >= 2 &&
        meets(t, x.plan) &&
        !plans.some((p, j) => p[4] < plans[x.plan][4] && meets(t, j))
      );
    case 5:
      return (
        x.margin === t &&
        x.threshold === -68 &&
        x.power === 18 &&
        x.positions?.[0] === 0 &&
        x.positions.at(-1) === 60 &&
        x.positions.every(
          (n, j) =>
            j === 0 || (n > x.positions[j - 1] && n - x.positions[j - 1] <= 5),
        ) &&
        route(x.positions, x.threshold, t, x.power).filter((s) => s.changed)
          .length === 1
      );
  }
}
