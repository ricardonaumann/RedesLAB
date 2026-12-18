import { z } from "zod";
import {
  ripPair,
  initialCosts,
  forwarding,
  trace,
  vectors,
  shortest,
  bgp,
  translations,
  interVlan,
  multicast,
} from "./routes";
const int = (min: number, max: number) => z.int().min(min).max(max);
const bool = z.boolean(),
  router = int(0, 2),
  vlan = int(2, 9),
  port = int(1024, 65535),
  answer = z.string().max(5);
const graph = {
  cost: z.array(int(0, 20)).length(9),
  source: int(0, 5),
  dest: int(0, 5),
  step: int(0, 6),
  answer,
};
export const routingSchemas = [
  { ttl: int(1, 16), dest: int(0, 4), step: int(0, 4), answer },
  {
    net: int(2, 8),
    up: z.array(bool).length(3),
    routes: z.array(z.tuple([router, int(0, 3), router])).max(9),
    node: router,
    lan: int(0, 3),
    hop: router,
    tested: bool,
  },
  graph,
  graph,
  {
    prefs: z.array(int(0, 250)).length(3),
    enabled: z.array(bool).length(3),
    loop: z.array(bool).length(3),
    answer,
  },
  {
    pat: bool,
    host: int(1, 8),
    port,
    events: z.array(z.tuple([int(1, 8), port])).max(16),
    reply: int(0, 15),
  },
  {
    left: vlan,
    right: vlan,
    ga: vlan,
    gb: vlan,
    mode: int(0, 1),
    allowed: z.array(vlan).max(8),
    ports: z.array(bool).length(2),
    routing: bool,
    tested: bool,
  },
  {
    groups: z.array(int(0, 2)).length(8),
    group: int(1, 2),
    v6: bool,
    sent: bool,
    answer,
  },
];
export const routingQuestions = [
  [
    "Qual rota vence quando vários prefixos válidos correspondem ao destino?",
    "A que tem mais bits de prefixo",
    "A primeira cadastrada",
    "A rota padrão",
    0,
  ],
  [
    "O que uma comunicação bidirecional exige?",
    "Uma única rota padrão em toda a rede",
    "Caminhos válidos de ida e de volta",
    "O mesmo endereço MAC nas duas redes",
    1,
  ],
  [
    "Qual métrica representa um destino inalcançável no RIP?",
    "0",
    "15",
    "16",
    2,
  ],
  [
    "Qual informação o Dijkstra acumula ao avaliar um caminho?",
    "Custos dos enlaces",
    "Tamanhos dos pacotes",
    "Endereços de origem",
    0,
  ],
  [
    "Qual anúncio deve ser descartado para evitar um loop de AS neste modelo?",
    "O de maior LOCAL_PREF",
    "O que contém o AS local no AS_PATH",
    "O de menor AS_PATH",
    1,
  ],
  [
    "Como o PAT distingue clientes TCP que compartilham um endereço externo?",
    "Por uma VLAN exclusiva",
    "Pelo TTL original",
    "Por portas traduzidas distintas",
    2,
  ],
  [
    "Qual é a função da SVI nesta bancada?",
    "Atuar como interface IP de uma VLAN",
    "Trocar o MAC do host",
    "Substituir o endereço do destino por broadcast",
    0,
  ],
  [
    "Qual protocolo informa a participação de receptores IPv6 em grupos locais?",
    "ARP",
    "MLD",
    "DHCPv4",
    1,
  ],
];
const correct = (value: string, n: number) =>
  /^\d+$/.test(value) && Number(value) === n;
export function routingGrade(i: number, x: any, t: number) {
  switch (i) {
    case 0:
      return (
        x.ttl === t + 2 &&
        x.dest === 0 &&
        x.step === 4 &&
        correct(x.answer, forwarding(x.ttl, x.dest).frames.at(-1).ttl)
      );
    case 1:
      return (
        x.net === t &&
        x.tested === true &&
        x.up?.[0] &&
        x.up[1] &&
        !x.up[2] &&
        !!x.routes &&
        trace(0, 2, t, x.up, x.routes).ok &&
        trace(2, 0, t, x.up, x.routes).ok
      );
    case 2:
    case 3: {
      const rip = i === 2;
      const [source, destination] = rip ? ripPair(t) : [0, 5];
      if (!x.cost || x.source !== source || x.dest !== destination)
        return false;
      if (rip) {
        if (x.cost.some((v, j) => (j === t - 2 ? v !== 0 : v === 0)))
          return false;
        const steps = vectors(x.cost);
        return (
          x.step === steps.length - 1 &&
          correct(x.answer, steps.at(-1).dist[source][destination])
        );
      }
      if (!x.cost.every((v, j) => v === (j ? initialCosts[j] : t)))
        return false;
      const steps = shortest(x.cost, 0);
      return (
        x.step === steps.length - 1 && correct(x.answer, steps.at(-1).dist[5])
      );
    }
    case 4:
      return (
        x.enabled?.every(Boolean) &&
        x.loop?.every((v) => !v) &&
        x.prefs?.[2] === 100 + 10 * t &&
        x.prefs[1] === 100 &&
        x.prefs[0] === 100 &&
        bgp(x.prefs, x.enabled, x.loop).best === 2 &&
        correct(x.answer, 64503)
      );
    case 5: {
      if (!x.pat || !x.events?.length) return false;
      const rows = translations(x.events, true);
      return (
        rows.length === t &&
        new Set(rows.map((r) => r.host)).size === t &&
        rows.every((r) => r.port === 5000 && r.host >= 1 && r.host <= t) &&
        rows[x.reply]?.host === t
      );
    }
    case 6:
      return (
        x.left === t &&
        x.right === 9 &&
        x.tested &&
        x.mode === 0 &&
        x.allowed?.length === 2 &&
        !!x.ports &&
        interVlan(x) === "Entrega entre VLANs"
      );
    case 7:
      return (
        x.group === 1 &&
        x.v6 &&
        x.sent &&
        !!x.groups &&
        x.groups.every((v, j) => (j < t ? v === 1 : v !== 1)) &&
        correct(x.answer, multicast(x.groups, 1).copies)
      );
  }
}
