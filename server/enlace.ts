import { z } from "zod";
import {
  addressKind,
  mac,
  frame,
  detection,
  switching,
  tree,
  collision,
  vlanTest,
} from "./ethernet";
const int = (max: number, min = 0) => z.int().min(min).max(max);
const list = (max: number, size: number, min = 0) =>
  z.array(int(max, min)).length(size);
const flag = z.boolean();
export const linkSchemas = [
  {
    src: z.string().max(17),
    dst: z.string().max(17),
    type: z.enum(["0800", "0806", "86DD"]),
    payload: z.string().max(350),
    tamper: flag,
    answer: z.string().max(8),
  },
  {
    bits: z.string().regex(/^[01]{16}$/),
    flips: z.array(int(15)).max(16),
    answer: z.enum(["", "todos", "crc", "paridade"]),
  },
  {
    from: int(8),
    to: int(9),
    events: z.array(z.tuple([int(8), int(9)])).max(40),
  },
  {
    access: list(8, 4, 2),
    trunks: z.array(flag).length(2),
    allowed: z.array(int(8, 2)).max(7),
    from: int(3),
    to: int(3),
    tested: flag,
  },
  { priority: list(15, 4), cost: list(20, 6, 1), down: z.array(int(5)).max(6) },
  {
    delay: int(8, 2),
    offset: int(25),
    device: z.enum(["Hub", "Switch"]),
    trials: z.array(z.tuple([int(1), int(8, 2), int(25)])).max(12),
  },
];
export const linkQuestions = [
  [
    "Qual campo identifica o protocolo transportado no Ethernet II?",
    "FCS",
    "EtherType",
    "MAC de origem",
    1,
  ],
  [
    "Que erro pode passar pela paridade simples?",
    "Inversão de um único bit",
    "Inversão de três bits",
    "Inversão de dois bits",
    2,
  ],
  [
    "Qual endereço o switch aprende ao receber um quadro?",
    "MAC de origem",
    "MAC de destino",
    "IP do gateway",
    0,
  ],
  [
    "O que permite distinguir VLANs no trunk da bancada?",
    "O FCS",
    "A etiqueta 802.1Q",
    "O endereço IP",
    1,
  ],
  [
    "Qual bridge vence a eleição na mesma instância STP?",
    "A de maior custo",
    "A com mais portas",
    "A de menor Bridge ID",
    2,
  ],
  [
    "Por que o Ethernet comutado full-duplex dispensa CSMA/CD?",
    "Os sentidos de transmissão são independentes",
    "A taxa é sempre 1 Gbit/s",
    "O switch remove o FCS",
    0,
  ],
];
export function linkGrade(i: number, x: any, t: number) {
  switch (i) {
    case 0:
      return (
        addressKind(x.src) === "Unicast" &&
        x.src !== "00:00:00:00:00:00" &&
        x.src.toUpperCase() !== mac(t - 1) &&
        x.dst?.toUpperCase() === mac(t - 1) &&
        x.type === "0800" &&
        !!x.payload &&
        x.tamper === false &&
        Number(x.answer) === frame(x).length
      );
    case 1: {
      if (
        !x.bits ||
        x.flips?.length !== 2 ||
        new Set(x.flips).size !== 2 ||
        !x.flips.includes(t - 1) ||
        x.answer !== "crc"
      )
        return false;
      const a = detection(x.bits),
        b = detection(
          [...x.bits]
            .map((v, j) => (x.flips.includes(j) ? String(1 - Number(v)) : v))
            .join(""),
        );
      return a[0] === b[0] && a[1] === b[1] && a[2] !== b[2];
    }
    case 2: {
      if (!x.events?.length || x.events.some(([a, b]) => a === b)) return false;
      const { log, last, table } = switching(x.events);
      return (
        table.size === t &&
        log.some((e) => e.result === "Flooding") &&
        last.result === "Unicast conhecido" &&
        last.to === 0
      );
    }
    case 3:
      return (
        x.tested === true &&
        x.access?.[0] === t &&
        x.access[2] === t &&
        x.trunks?.every(Boolean) &&
        x.allowed?.length === 1 &&
        x.allowed[0] === t &&
        x.from === 0 &&
        x.to === 2 &&
        vlanTest(x, 0, 2) === "Entregue" &&
        x.access[1] !== t &&
        x.access[1] === x.access[3]
      );
    case 4: {
      if (!x.priority || !x.cost || x.down?.length !== 1) return false;
      const before = tree(x.priority, x.cost, []),
        after = tree(x.priority, x.cost, x.down);
      return (
        before.elected[0] === (t - 1) % 4 &&
        before.forward.includes(x.down[0]) &&
        after.elected.length === 1 &&
        before.blocked.some((k) => after.forward.includes(k))
      );
    }
    case 5:
      return (
        x.trials?.some(
          ([m, d, o]) => m === 0 && d === t && collision(o, d, false).collision,
        ) &&
        x.trials.some(([m, d, o]) => m === 1 && d === t && o === 0) &&
        x.trials.some(([m, d, o]) => m === 0 && d === t && o === d)
      );
  }
}
