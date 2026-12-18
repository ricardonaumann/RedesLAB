import { z } from "zod";
import {
  dns,
  checks,
  http,
  payload,
  waterfall,
  cdn,
  balance,
  rest,
} from "./web";
const n = (max: number, min = 0) => z.int().min(min).max(max),
  text = z.string().max(120),
  ttl = n(80, 20),
  answer = z.string().max(5),
  method = n(3),
  id = n(8, 1);
export const webSchemas = [
  { site: n(2), ttl, actions: z.array(n(2)).max(64), answer },
  { values: z.array(text).length(8), tested: z.boolean() },
  {
    method,
    path: text,
    host: text,
    type: n(1),
    body: text,
    status: n(6),
    response: text,
    checked: z.boolean(),
  },
  { count: n(10, 2), rtt: n(150, 20), lanes: n(4, 1), loss: n(10), answer },
  { ttl, actions: z.array(n(3)).max(32), answer },
  { mode: n(2), down: n(3), count: n(24), answer },
  {
    method,
    id,
    body: text,
    history: z.array(z.tuple([method, id, text])).max(24),
  },
];
export const webQuestions = [
  [
    "Qual servidor responde pelos dados da zona consultada?",
    "Autoritativo",
    "Raiz em todos os casos",
    "Proxy HTTP",
    0,
  ],
  [
    "Qual registro identifica o servidor de correio do domínio?",
    "AAAA",
    "MX",
    "PTR",
    1,
  ],
  ["Qual código indica a criação de um recurso?", "404", "204", "201", 2],
  [
    "Como o HTTP/3 transporta fluxos independentes?",
    "Com QUIC",
    "Com um TCP por objeto",
    "Com DNS",
    0,
  ],
  [
    "O que ocorre em um acerto de cache válido nesta CDN?",
    "O objeto é removido",
    "A borda responde localmente",
    "A origem sempre é consultada",
    1,
  ],
  [
    "O que o algoritmo Menos conexões considera?",
    "Endereço DNS",
    "Tamanho do arquivo",
    "Conexões ativas por servidor disponível",
    2,
  ],
  [
    "Qual método substitui a representação do recurso nesta API?",
    "PUT",
    "GET",
    "DELETE",
    0,
  ],
];
export function webGrade(i: number, x: any, t: number) {
  if (!z.object(webSchemas[i]).safeParse(x).success) return false;
  switch (i) {
    case 0: {
      const s = dns(x.site, x.ttl, x.actions);
      return (
        x.site === 0 &&
        x.ttl === t * 10 &&
        s?.step === 0 &&
        s.results.join() === "MISS,HIT,MISS" &&
        x.answer === String(s.requests)
      );
    }
    case 1:
      return x.tested && checks(x.values, t).every(Boolean);
    case 2:
      return (
        x.checked &&
        http(x) === 201 &&
        x.status === 1 &&
        payload(x.body) === "Redes" + t &&
        payload(x.response) === "Redes" + t
      );
    case 3:
      return (
        x.count === 10 &&
        x.rtt === 80 &&
        x.lanes === 2 &&
        x.loss === t &&
        x.answer === String(waterfall(10, 80, 2, t)[1].early)
      );
    case 4: {
      const s = cdn(x.ttl, x.actions);
      return (
        x.ttl === 10 * t &&
        x.actions.filter((v: number) => v !== 3).join() === "0,0,1,0" &&
        s.outcomes.join() === "MISS,HIT,MISS,MISS" &&
        x.answer === String(s.origin)
      );
    }
    case 5:
      return (
        x.mode === 1 &&
        !x.down &&
        x.count === 2 * t &&
        x.answer === String(balance(1, 0, x.count).totals[0])
      );
    case 6: {
      const log = rest(x.history).slice(-5);
      return (
        log.length === 5 &&
        log.every(
          (r, j) =>
            r.id === t &&
            r.method === [1, 0, 2, 3, 0][j] &&
            r.status === [201, 200, 200, 204, 404][j],
        ) &&
        log[0].json !== log[2].json
      );
    }
    default:
      return false;
  }
}
