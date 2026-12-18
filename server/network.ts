import { z } from "zod";
import {
  needs,
  plan,
  smallest,
  subnet,
  ipv6,
  ip6Example,
  fragments,
  configSteps,
} from "./ip";
const int = (a: number, b: number) => z.int().min(a).max(b);
const version = z.union([z.literal(4), z.literal(6)]);
const text = z.string().max(50);
const mode = int(0, 2),
  id = int(1, 254);
export const networkSchemas = [
  { ip: text, prefix: int(0, 32), network: text, broadcast: text, hosts: text },
  { rows: z.array(z.tuple([int(1, 254), int(0, 255), int(24, 30)])).length(4) },
  {
    version,
    bytes: int(20, 65000),
    ttl: int(1, 255),
    proto: z.union([z.literal(6), z.literal(17)]),
    traffic: int(0, 255),
    flow: int(0, 1048575),
    answer: text,
  },
  {
    version,
    bytes: int(1, 65000),
    mtu: int(1280, 9000),
    df: z.boolean(),
    source: z.boolean(),
    count: text,
    offset: text,
  },
  {
    version,
    host: int(2, 99),
    step: int(0, 3),
    events: z.array(z.tuple([version, int(2, 99)])).max(32),
  },
  { mode, id, step: int(0, 7), events: z.array(z.tuple([mode, id])).max(16) },
  { ip: text, prefix: int(0, 128), short: text, network: text },
];
export const networkQuestions = [
  [
    "Como se obtém o endereço de rede IPv4?",
    "AND bit a bit entre endereço e máscara",
    "OR entre endereço e máscara",
    "Soma dos octetos",
    0,
  ],
  [
    "Qual é a vantagem de VLSM?",
    "Tornar todas as LANs do mesmo tamanho",
    "Dispensar o roteamento",
    "Dimensionar cada bloco conforme a demanda",
    2,
  ],
  [
    "Qual campo do IPv6 limita a quantidade de saltos?",
    "Flow Label",
    "Hop Limit",
    "Payload Length",
    1,
  ],
  [
    "Em que unidade é expresso o offset de fragmentação IPv4?",
    "Blocos de oito bytes",
    "Bits individuais",
    "Pacotes completos",
    0,
  ],
  [
    "Qual protocolo transporta Neighbor Solicitation e Neighbor Advertisement?",
    "ARP",
    "ICMPv6",
    "DHCPv6",
    1,
  ],
  [
    "Como uma estação IPv6 aprende o roteador padrão neste cenário?",
    "Por consulta DNS",
    "Pelo identificador da interface",
    "Pelo Router Advertisement",
    2,
  ],
  [
    "Quantas vezes o símbolo :: pode aparecer em um endereço IPv6 válido?",
    "No máximo uma",
    "Duas, uma em cada metade",
    "Uma vez por sequência de zeros",
    0,
  ],
];
const numberIs = (s: string, n: number) => /^\d+$/.test(s) && Number(s) === n;
export function networkGrade(i: number, x: any, t: number) {
  switch (i) {
    case 0: {
      const s = subnet("192.168.10.74", 22 + t);
      return (
        x.ip === "192.168.10.74" &&
        x.prefix === 22 + t &&
        x.network?.trim() === s.network &&
        x.broadcast?.trim() === s.broadcast &&
        numberIs(x.hosts, s.hosts)
      );
    }
    case 1:
      return (
        !!x.rows &&
        plan(x.rows).every(
          (r, j) =>
            r.demand === needs(t)[j] &&
            r.prefix === smallest(r.demand) &&
            !r.errors.length,
        )
      );
    case 2:
      return (
        x.version === 6 &&
        x.bytes === 100 * t &&
        x.ttl === 64 &&
        x.proto === 17 &&
        numberIs(x.answer, x.bytes + 40)
      );
    case 3: {
      if (
        x.version !== 4 ||
        x.df !== false ||
        x.bytes !== t * 1000 ||
        x.mtu !== 1500
      )
        return false;
      const parts = fragments(x.bytes, x.mtu, 4, false, false);
      return (
        numberIs(x.count, parts.length) &&
        numberIs(x.offset, parts.at(-1).offset)
      );
    }
    case 4:
      return (
        !!x.events &&
        x.events.filter(([v, h]) => v === 4 && h === t).length >= 2 &&
        x.events.some(([v, h]) => v === 6 && h === t)
      );
    case 5:
      return (
        !!x.events &&
        [0, 1, 2].every((m) => x.events.some(([v, h]) => v === m && h === t)) &&
        x.mode === 2 &&
        x.id === t &&
        x.step === configSteps(2, t).length
      );
    case 6: {
      const a = ipv6(ip6Example(t), 48);
      return (
        x.prefix === 48 &&
        ipv6(x.ip, 48)?.canonical === a.canonical &&
        x.short?.trim() === a.canonical &&
        x.network?.trim() === a.network + "/48"
      );
    }
  }
}
