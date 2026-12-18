import { z } from "zod";
import {
  handshake,
  reliable,
  flow,
  reno,
  compare,
  program,
  socketKey,
} from "./transport";
const n = (max: number, min = 0) => z.int().min(min).max(max),
  port = n(65535, 1),
  answer = z.string().max(6);
export const transportSchemas = [
  {
    client: n(9000),
    server: n(9000),
    bytes: n(1400, 100),
    reset: z.boolean(),
    step: n(9),
    answer,
  },
  { mss: n(1400, 100), issue: n(3), at: n(8, 1), step: n(9), answer },
  { capacity: n(8, 1), limit: n(8, 1), actions: z.array(n(2)).max(64) },
  { threshold: n(16, 2), loss: n(14, 1), mode: n(2), answer },
  { rtt: n(200, 20), spacing: n(30, 1), loss: n(10), time: n(700), answer },
  {
    service: n(2),
    port,
    connections: z.array(z.tuple([n(2), port])).max(12),
    reply: n(11),
  },
  {
    server: port,
    client: port,
    message: z.string().max(40),
    history: z.array(n(11)).max(12),
  },
];
export const transportQuestions = [
  [
    "O que o ACK cumulativo informa?",
    "O próximo byte esperado",
    "A porta de origem",
    "O tamanho do cabeçalho",
    0,
  ],
  [
    "Como o TCP identifica dados repetidos?",
    "Pelo TTL",
    "Pelo intervalo de números de sequência",
    "Pela porta de destino",
    1,
  ],
  [
    "Qual é o papel de rwnd?",
    "Controlar o caminho IP",
    "Estimar o RTT",
    "Anunciar espaço no receptor",
    2,
  ],
  [
    "O que dispara Fast Retransmit no Reno clássico?",
    "Três ACKs duplicados",
    "Uma janela de recepção cheia",
    "O FIN",
    0,
  ],
  [
    "Qual a vantagem de fluxos independentes no QUIC?",
    "Eliminar perdas",
    "Entregar dados de outro fluxo enquanto um aguarda reparo",
    "Dispensar controle de congestionamento",
    1,
  ],
  [
    "O que distingue duas conexões TCP dos mesmos IPs para a mesma porta de destino?",
    "A porta de origem",
    "O MSS",
    "O tamanho do ACK",
    0,
  ],
  [
    "Qual chamada obtém o socket da conexão pendente?",
    "listen",
    "bind",
    "accept",
    2,
  ],
];
export function transportGrade(i: number, x: any, t: number) {
  if (!z.object(transportSchemas[i]).safeParse(x).success) return false;
  switch (i) {
    case 0: {
      const events = handshake(x.client, x.server, x.bytes, x.reset);
      return (
        x.client === 1000 &&
        x.server === 5000 &&
        x.bytes === 100 * t &&
        !x.reset &&
        x.step === events.length &&
        x.answer === String(events[4].ack)
      );
    }
    case 1: {
      const events = reliable(x.mss, x.issue, x.at);
      return (
        x.mss === 100 &&
        x.issue === 1 &&
        x.at === t &&
        x.step === events.length &&
        x.answer === String(events.at(-1)?.seq)
      );
    }
    case 2: {
      const state = flow(x.capacity, x.limit, x.actions);
      return (
        x.capacity === t &&
        x.limit === 8 &&
        state?.reopened === true &&
        state.available > 0
      );
    }
    case 3:
      return (
        x.threshold === 8 &&
        x.loss === t + 3 &&
        x.mode === 2 &&
        x.answer === String(reno(x.threshold, x.loss, x.mode).at(-1)?.ss)
      );
    case 4: {
      const { firstPass, rows } = compare(x.rtt, x.spacing, x.loss);
      return (
        x.rtt === 80 &&
        x.spacing === 10 &&
        x.loss === t &&
        x.time >= firstPass &&
        x.answer ===
          String(rows[2].delivered.filter((time) => time <= firstPass).length)
      );
    }
    case 5: {
      const keys = new Set(x.connections.map(socketKey));
      return (
        x.connections.length === t + 1 &&
        keys.size === t + 1 &&
        Array.from({ length: t }, (_, j) =>
          keys.has(socketKey([0, 50001 + j])),
        ).every(Boolean) &&
        x.connections[x.reply]?.[0] === 2 &&
        x.connections[x.reply]?.[1] === 50001
      );
    }
    case 6:
      return (
        x.client === 8000 + t &&
        x.server === x.client &&
        x.message === "Rede" + t &&
        program(x.history)?.finished === true
      );
    default:
      return false;
  }
}
