import { useEffect, useState } from "react";
import {
  Layers,
  Network,
  Route,
  Globe,
  Gauge,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import { motion } from "motion/react";
import { advancedLabs, AdvancedBench } from "./AdvancedBench";
import { webLabs } from "./web";
import { WebBench } from "./WebBench";
import { transportLabs } from "./transport";
import { TransportBench } from "./TransportBench";
import { routingLabs } from "./routing";
import { RouteBench } from "./RouteBench";
import { networkLabs } from "./network";
import { IpBench } from "./IpBench";
import { wifi } from "./wifi";
import { WifiBench } from "./WifiBench";
import { enlace } from "./enlace";
import { LinkBench } from "./LinkBench";
import { physical } from "./physical";
import { PhysicalBench } from "./PhysicalBench";
export const titles = [
  "Encapsulamento TCP/IP",
  "Topologias de rede",
  "Circuitos e pacotes",
  "Arquitetura da Internet",
  "Desempenho de redes",
  ...physical.map((a) => a.title),
  ...enlace.map((a) => a.title),
  ...wifi.map((a) => a.title),
  ...networkLabs.map((a) => a.title),
  ...routingLabs.map((a) => a.title),
  ...transportLabs.map((a) => a.title),
  ...webLabs.map((a) => a.title),
  ...advancedLabs.map((a) => a.title),
];
export const lessons = [
  {
    number: "01",
    short: "Introdução às redes",
    unit: "I",
    name: "Introdução às redes e à arquitetura TCP/IP",
    start: 0,
    end: 5,
  },
  {
    number: "02",
    short: "Camada física",
    unit: "I",
    name: "Camada física e transmissão de dados",
    start: 5,
    end: 12,
  },
  {
    number: "03",
    short: "Enlace e Ethernet",
    unit: "II",
    name: "Camada de enlace, Ethernet e comutação",
    start: 12,
    end: 18,
  },
  {
    number: "04",
    short: "Redes sem fio",
    unit: "II",
    name: "Redes locais sem fio e tecnologias de acesso",
    start: 18,
    end: 24,
  },
  {
    number: "05",
    short: "IPv4 e IPv6",
    unit: "III",
    name: "Camada de rede e endereçamento IPv4 e IPv6",
    start: 24,
    end: 31,
  },
  {
    number: "06",
    short: "Roteamento",
    unit: "III",
    name: "Roteamento e interconexão de redes",
    start: 31,
    end: 39,
  },
  {
    number: "07",
    short: "TCP, UDP e QUIC",
    unit: "III",
    name: "Camada de transporte · TCP, UDP e QUIC",
    start: 39,
    end: 46,
  },
  {
    number: "08",
    short: "DNS, Web e HTTP",
    unit: "IV",
    name: "Camada de aplicação · DNS, Web e HTTP",
    start: 46,
    end: 53,
  },
  {
    number: "09",
    short: "Serviços de rede",
    name: "Arquivos, correio eletrônico e gerenciamento de redes",
    start: 53,
    end: 59,
    unit: "IV",
  },
  {
    number: "10",
    short: "Multimídia e QoS",
    name: "Comunicação multimídia, tempo real e QoS",
    start: 59,
    end: 65,
    unit: "IV",
  },
  {
    number: "11",
    short: "Criptografia e TLS",
    name: "Criptografia e comunicações seguras",
    start: 65,
    end: 73,
    unit: "V",
  },
  {
    number: "12",
    short: "Segurança de redes",
    name: "Ameaças, defesa e proteção de infraestruturas",
    start: 73,
    end: 82,
    unit: "V",
  },
];
export const labNumber = (k: number) => String(k + 1).padStart(2, "0");
export const icons = [
  Layers,
  Network,
  Route,
  Globe,
  Gauge,
  ...physical.map((a) => a.icon),
  ...enlace.map((a) => a.icon),
  ...wifi.map((a) => a.icon),
  ...networkLabs.map((a) => a.icon),
  ...routingLabs.map((a) => a.icon),
  ...transportLabs.map((a) => a.icon),
  ...webLabs.map((a) => a.icon),
  ...advancedLabs.map((a) => a.icon),
];
export const intro = [
  "Acompanhe uma mensagem pelas camadas da rede.",
  "Interrompa enlaces e investigue a conectividade.",
  "Compare a reserva de recursos e as filas de pacotes.",
  "Explore o caminho entre um cliente e um servidor.",
  "Meça os componentes do atraso de uma transmissão.",
  ...physical.map((a) => a.intro),
  ...enlace.map((a) => a.intro),
  ...wifi.map((a) => a.intro),
  ...networkLabs.map((a) => a.intro),
  ...routingLabs.map((a) => a.intro),
  ...transportLabs.map((a) => a.intro),
  ...webLabs.map((a) => a.intro),
  ...advancedLabs.map((a) => a.intro),
];
const theory = [
  "Um protocolo define regras entre pares. Cada camada oferece um serviço à camada superior por uma interface. No modelo didático de cinco camadas, aplicação reúne as camadas 5 a 7 do OSI. Transporte, rede, enlace e física correspondem às camadas 4 a 1. No TCP/IP de quatro camadas, enlace e física integram o acesso à rede. TCP estabelece conexão e oferece entrega ordenada. UDP envia datagramas sem estabelecer conexão.",
  "A topologia física descreve as ligações. A lógica descreve como os dados circulam. Uma interface conecta o dispositivo ao meio, o switch encaminha quadros dentro da LAN e o roteador interliga redes. Um ponto de acesso conecta estações sem fio. Aqui cada enlace é bidirecional e qualquer nó ativo pode retransmitir em uma malha. O barramento representa um cabo compartilhado sem derivações redundantes.",
  "Um circuito reserva capacidade durante a conexão, mesmo em silêncio. Pacotes de diferentes origens compartilham o enlace conforme a demanda. Uma fila absorve picos, mas aumenta o atraso e pode transbordar. Variações do atraso entre pacotes são chamadas de jitter.",
  "Da ARPANET à adoção do TCP/IP em 1983, a Internet evoluiu para uma rede de redes. Um sistema autônomo (AS) tem política própria de roteamento. Operadoras trocam tráfego diretamente em um IX ou compram trânsito de outras redes. Um backbone interliga regiões. No modelo cliente-servidor o cliente solicita recursos ao servidor. Em P2P cada par pode também fornecê-los.",
  "Largura de banda nominal é a capacidade do enlace. Vazão é a taxa efetivamente transferida. Transmissão depende do número de bits e da taxa, propagação depende da distância e da velocidade do sinal. Atraso de processamento e espera em fila também contribuem para a latência. A perda reduz a quantidade útil recebida.",
  ...physical.map((a) => a.theory),
  ...enlace.map((a) => a.theory),
  ...wifi.map((a) => a.theory),
  ...networkLabs.map((a) => a.theory),
  ...routingLabs.map((a) => a.theory),
  ...transportLabs.map((a) => a.theory),
  ...webLabs.map((a) => a.theory),
  ...advancedLabs.map((a) => a.theory),
];
export const tasks = [
  (t: number) =>
    "Envie uma mensagem com pelo menos " +
    t +
    " bytes e avance até recuperar a mensagem na aplicação de destino.",
  (t: number) =>
    "Na malha, interrompa pelo menos " +
    t +
    " enlaces sem desconectar nenhum dos seis nós.",
  (t: number) =>
    "Com " +
    t +
    " clientes ativos, encontre a menor capacidade inteira que evita o crescimento da fila.",
  (t: number) =>
    "Selecione o caminho pelo IX, ajuste cada salto para " +
    t +
    " ms e avance até o servidor.",
  (t: number) =>
    "Ajuste o pacote para 1.000 bytes e o enlace para " +
    t +
    " Mbps. Informe o atraso de transmissão em ms com duas casas decimais.",
  ...physical.map((a) => a.task),
  ...enlace.map((a) => a.task),
  ...wifi.map((a) => a.task),
  ...networkLabs.map((a) => a.task),
  ...routingLabs.map((a) => a.task),
  ...transportLabs.map((a) => a.task),
  ...webLabs.map((a) => a.task),
  ...advancedLabs.map((a) => a.task),
];
const hints = [
  "Observe a PDU antes e depois de cruzar o meio físico. Caracteres acentuados podem ocupar vários bytes.",
  "Preserve caminhos alternativos entre os grupos. Clique na linha para restaurar um enlace.",
  "Cada cliente gera 2 Mbps. Compare demanda e capacidade.",
  "O IX permite interconexão direta. Compare as duas rotas com o mesmo atraso por salto.",
  "Converta bytes em bits e divida pela taxa em bits por segundo. Multiplique por mil para obter ms.",
  ...physical.map((a) => a.hint),
  ...enlace.map((a) => a.hint),
  ...wifi.map((a) => a.hint),
  ...networkLabs.map((a) => a.hint),
  ...routingLabs.map((a) => a.hint),
  ...transportLabs.map((a) => a.hint),
  ...webLabs.map((a) => a.hint),
  ...advancedLabs.map((a) => a.hint),
];
const initial = [
  { step: 0, msg: "Olá, FURB!" },
  { shape: "Estrela", off: [], down: [] },
  { clients: 4, capacity: 6, seconds: 3 },
  { path: "Trânsito", hop: 0, delay: 5 },
  { size: 1500, rate: 10, km: 200, proc: 1, queue: 2, loss: 0, answer: "" },
  ...physical.map((a) => a.initial),
  ...enlace.map((a) => a.initial),
  ...wifi.map((a) => a.initial),
  ...networkLabs.map((a) => a.initial),
  ...routingLabs.map((a) => a.initial),
  ...transportLabs.map((a) => a.initial),
  ...webLabs.map((a) => a.initial),
  ...advancedLabs.map((a) => a.initial),
];
export function state(i: number, data: any) {
  return { ...initial[i], note: "", ...data };
}
export function Bench({ i, x, set, p }: any) {
  const [play, run] = useState(false);
  const Range = (
    k: string,
    name: string,
    min: number,
    max: number,
    step = 1,
  ) => (
    <label>
      {name} · {x[k]}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={x[k]}
        onChange={(e) => set({ [k]: +e.target.value })}
      />
    </label>
  );
  const {
    msg,
    step,
    clients,
    capacity,
    seconds,
    hop,
    delay,
    path,
    size,
    rate,
    km,
    queue,
    proc,
    loss,
  } = x;
  const route = [
    "Cliente",
    "ISP local",
    ...(path === "IX" ? ["IX"] : ["Trânsito", "Backbone"]),
    "AS de destino",
    "Servidor",
  ];
  const field = i === 0 ? "step" : "hop",
    last = i === 0 ? 8 : route.length - 1;
  useEffect(() => {
    if (!play) return;
    if (x[field] >= last) {
      run(false);
      return;
    }
    const id = setTimeout(() => set({ [field]: x[field] + 1 }), 1100);
    return () => clearTimeout(id);
  }, [play, x[field], last]);
  const controls = (
    <div className="row">
      <button
        onClick={() => {
          run(false);
          set({ [field]: 0 });
        }}
      >
        <RotateCcw />
        Reiniciar
      </button>
      <button
        disabled={!x[field]}
        onClick={() => set({ [field]: x[field] - 1 })}
      >
        Voltar
      </button>
      <button
        disabled={x[field] === last}
        onClick={() => set({ [field]: x[field] + 1 })}
      >
        Avançar
      </button>
      <button
        className="primary"
        disabled={x[field] === last}
        onClick={() => run(!play)}
      >
        {play ? <Pause /> : <Play />}
        {play ? "Pausar" : "Animar"}
      </button>
    </div>
  );
  let view;
  if (i >= 53) view = <AdvancedBench {...{ i, x, set, p }} />;
  else if (i >= 46) view = <WebBench {...{ i, x, set, p }} />;
  else if (i >= 39) view = <TransportBench {...{ i, x, set, p }} />;
  else if (i >= 31) view = <RouteBench {...{ i, x, set, p }} />;
  else if (i >= 24) view = <IpBench {...{ i, x, set, p }} />;
  else if (i >= 18) view = <WifiBench {...{ i, x, set, p }} />;
  else if (i >= 12) view = <LinkBench {...{ i, x, set, p }} />;
  else if (i >= 5) view = <PhysicalBench {...{ i, x, set, p }} />;
  else if (i === 0) {
    const l = 4 - Math.abs(4 - step),
      bytes = new TextEncoder().encode(msg);
    const parts = [
      [
        "Ethernet · 14 B",
        "IP · 20 B",
        "TCP · 20 B",
        "Dados · " + bytes.length + " B",
        "FCS · 4 B",
      ].slice(Math.max(0, 3 - l), l >= 3 ? 5 : 4),
    ][0];
    const bits = Array.from(bytes, (b) => b.toString(2).padStart(8, "0")).join(
      " ",
    );
    view = (
      <>
        <label>
          Mensagem de aplicação
          <input
            maxLength={64}
            value={msg}
            onChange={(e) => {
              run(false);
              set({ msg: e.target.value, step: 0 });
            }}
          />
        </label>
        <div className="stack">
          {["Aplicação", "Transporte", "Rede", "Enlace", "Física"].map(
            (name, j) => (
              <button
                key={j}
                className={l === j ? "active" : ""}
                onClick={() => set({ step: step > 4 ? 8 - j : j })}
              >
                {name}
                <small>OSI {["5–7", "4", "3", "2", "1"][j]}</small>
              </button>
            ),
          )}
        </div>
        <h3>
          {step < 4 ? "Origem" : step === 4 ? "Meio físico" : "Destino"} ·{" "}
          {["Mensagem", "Segmento", "Pacote", "Quadro", "Bits"][l]}
        </h3>
        <div className="parts">
          {parts.map((part, j) => (
            <motion.strong
              key={part + step}
              initial={{ y: 8, opacity: 0.2 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: j * 0.07 }}
            >
              {part}
            </motion.strong>
          ))}
        </div>
        <p>
          {
            [
              "A aplicação codifica o texto em UTF-8.",
              "TCP identifica as portas de origem e destino.",
              "IPv4 identifica os endereços de origem e destino.",
              "Ethernet usa endereços MAC e verificação de erros.",
              "O meio transporta sinais que representam bits.",
              "O destino verifica o FCS e remove o quadro.",
              "IP remove seu cabeçalho e entrega o segmento ao TCP.",
              "TCP reconstrói os dados e os entrega à aplicação.",
              "Mensagem recebida — " + msg,
            ][step]
          }
        </p>
        <details open={l === 4}>
          <summary>Dados em binário · UTF-8</summary>
          <code>{bits}</code>
        </details>
        <small>
          IPv4 e TCP sem opções. Tamanhos sem preenchimento, preâmbulo ou
          intervalo entre quadros.
        </small>
        {controls}
      </>
    );
  } else if (i === 1) view = <Graph {...{ x, set }} />;
  else if (i === 2) {
    const load = clients * 2,
      q = Math.max(0, load - capacity) * seconds;
    view = (
      <>
        <div className="fields">
          {Range("clients", "Clientes", 1, 10)}
          {Range("capacity", "Enlace (Mbps)", 1, 20)}
          {Range("seconds", "Duração (s)", 1, 20)}
        </div>
        <h3>Circuitos · reserva de 2 Mbps por cliente</h3>
        <div className="parts">
          {Array.from({ length: clients }, (_, j) => (
            <strong
              key={j}
              style={{
                background: j * 2 + 2 <= capacity ? "#137f80" : "#bd4766",
              }}
            >
              {j + 1}
            </strong>
          ))}
        </div>
        <p>
          {Math.max(0, clients - Math.floor(capacity / 2))} bloqueado(s) ·{" "}
          {Math.min(clients, Math.floor(capacity / 2)) * 2} Mbps reservados
        </p>
        <h3>Pacotes · demanda de {load} Mbps</h3>
        <progress value={Math.min(20, q)} max="20" />
        <p>
          Fila de {Math.min(20, q)} / 20 Mbit · {Math.max(0, q - 20)} Mbit
          descartados
        </p>
        <p>
          Vazão de {Math.min(load, capacity)} Mbps · espera no fim da fila de{" "}
          {(Math.min(20, q) / capacity).toFixed(2)} s
        </p>
        <small>
          Fluxo constante, fila inicialmente vazia e atendimento contínuo.
        </small>
      </>
    );
  } else if (i === 3)
    view = (
      <>
        <div className="row">
          {["Trânsito", "IX"].map((a) => (
            <button
              key={a}
              className={path === a ? "active" : ""}
              onClick={() => {
                run(false);
                set({ path: a, hop: 0 });
              }}
            >
              {a}
            </button>
          ))}
        </div>
        {Range("delay", "Atraso por trecho (ms)", 1, 20)}
        <div className="parts">
          {route.map((a, j) => (
            <motion.strong animate={{ opacity: j <= hop ? 1 : 0.4 }} key={a}>
              {a}
            </motion.strong>
          ))}
        </div>
        <h3>
          {route[hop]} · {hop * delay} ms acumulados
        </h3>
        <p>
          Modelo de trechos lógicos. Um IX opera como infraestrutura de
          interconexão e pode ser invisível em traceroute.
        </p>
        {controls}
      </>
    );
  else {
    const times = [(size * 8) / rate / 1000, km / 200, proc, queue],
      sum = times.reduce((a, b) => a + b, 0);
    view = (
      <>
        <div className="fields">
          {Range("size", "Pacote (bytes)", 100, 1500, 100)}
          {Range("rate", "Taxa (Mbps)", 1, 100)}
          {Range("km", "Distância (km)", 0, 5000, 10)}
          {Range("proc", "Processamento (ms)", 0, 10)}
          {Range("queue", "Fila (ms)", 0, 50)}
          {Range("loss", "Perda (%)", 0, 100)}
        </div>
        <h3>Atraso total · {sum.toFixed(3)} ms</h3>
        <div className="parts">
          {times.map((v, j) => (
            <strong key={j} style={{ flexGrow: v }}>
              {["Transmissão", "Propagação", "Processamento", "Fila"][j]} ·{" "}
              {v.toFixed(3)} ms
            </strong>
          ))}
        </div>
        <p>
          Vazão útil estimada de {(rate * (1 - loss / 100)).toFixed(2)} Mbps
        </p>
        <small>
          Enlace saturado, sem retransmissões ou overhead. Velocidade do sinal
          de 200.000 km/s.
        </small>
        <label>
          Seu cálculo de transmissão (ms)
          <input
            maxLength={32}
            inputMode="decimal"
            value={x.answer}
            onChange={(e) => set({ answer: e.target.value.replace(",", ".") })}
          />
        </label>
      </>
    );
  }
  return (
    <>
      <section>
        <span className="tag">Roteiro guiado</span>
        <h2>{intro[i]}</h2>
        <p>{theory[i]}</p>
        {p.guide && <p className="pre">{p.guide}</p>}
        <div className="call">
          <b>Desafio prático · 6 pontos</b>
          <div>{tasks[i](p.target)}</div>
        </div>
        <details>
          <summary>Ver dica</summary>
          {hints[i]}
        </details>
      </section>
      <section className="bench">{view}</section>
      <section>
        <span className="tag">Verificação · 4 pontos</span>
        <h2>{p.question}</h2>
        {p.options.map((a, j) => (
          <button
            key={j}
            className={"option " + (x.choice === j ? "active" : "")}
            onClick={() => set({ choice: j })}
          >
            {"ABC"[j]} · {a}
          </button>
        ))}
        <label>
          Conclusão para o professor
          <textarea
            maxLength={3000}
            placeholder="O que mudou durante o experimento? Explique o resultado."
            value={x.note}
            onChange={(e) => set({ note: e.target.value })}
          />
        </label>
        <small>
          {i >= 24 ? (
            <>
              Referências{" "}
              {(i >= 53
                ? advancedLabs[i - 53]
                : i >= 46
                  ? webLabs[i - 46]
                  : i >= 39
                    ? transportLabs[i - 39]
                    : i >= 31
                      ? routingLabs[i - 31]
                      : networkLabs[i - 24]
              ).refs.map((n) => (
                <a
                  key={n}
                  href={"https://www.rfc-editor.org/rfc/rfc" + n + ".html"}
                  target="_blank"
                  rel="noreferrer"
                >
                  {" "}
                  · RFC {n}
                </a>
              ))}
            </>
          ) : i >= 18 ? (
            <>
              Referências · IEEE 802.11 ·{" "}
              <a
                href="https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.1238-13-202509-I%21%21PDF-E.pdf"
                target="_blank"
                rel="noreferrer"
              >
                Propagação em interiores
              </a>{" "}
              ·{" "}
              <a
                href="https://support.apple.com/en-mide/guide/deployment/dep98f116c0f/web"
                target="_blank"
                rel="noreferrer"
              >
                Roaming Wi-Fi
              </a>
              .
            </>
          ) : i >= 12 ? (
            <>
              Referências · IEEE 802.3 e 802.1Q ·{" "}
              <a
                href="https://wiki.wireshark.org/Ethernet/"
                target="_blank"
                rel="noreferrer"
              >
                Ethernet no Wireshark
              </a>{" "}
              ·{" "}
              <a
                href="https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/configure-mac.html"
                target="_blank"
                rel="noreferrer"
              >
                Tabela MAC
              </a>
              .
            </>
          ) : i >= 5 ? (
            <>
              Referências · Tanenbaum e Wetherall, Redes de Computadores, cap. 2
              · Forouzan, Comunicação de Dados e Redes de Computadores, caps. 3
              a 7 ·{" "}
              <a
                href="https://pld.cs.luc.edu/courses/346/sum07/formulas.html"
                target="_blank"
                rel="noreferrer"
              >
                Fórmulas de telecomunicações
              </a>
              .
            </>
          ) : (
            <>
              Referências · Kurose e Ross, Redes de Computadores e a Internet,
              cap. 1 · Tanenbaum e Wetherall, Redes de Computadores, cap. 1 ·
              RFC 1122.
            </>
          )}
        </small>
      </section>
    </>
  );
}
function Graph({ x, set }: any) {
  const { shape, off, down } = x;
  const pts = Array.from({ length: 6 }, (_, i) => [
    260 + 185 * Math.sin((i * Math.PI) / 3),
    135 - 106 * Math.cos((i * Math.PI) / 3),
  ]);
  const edges: number[][] = [];
  if (shape === "Estrela") {
    pts[0] = [260, 135];
    for (let i = 1; i < 6; i++) edges.push([0, i]);
  }
  if (shape === "Malha")
    for (let i = 0; i < 6; i++)
      for (let j = i + 1; j < 6; j++) edges.push([i, j]);
  if (shape === "Anel" || shape === "Barramento")
    for (let i = 0; i < 6; i++) {
      if (shape === "Barramento") pts[i] = [44 + i * 86, 130];
      if (i < 5 || shape === "Anel") edges.push([i, (i + 1) % 6]);
    }
  if (shape === "Árvore") {
    pts.splice(
      0,
      6,
      [260, 30],
      [130, 130],
      [390, 130],
      [65, 230],
      [195, 230],
      [390, 230],
    );
    edges.push([0, 1], [0, 2], [1, 3], [1, 4], [2, 5]);
  }
  const seen = new Set(down.includes(0) ? [] : [0]);
  for (let round = 0; round < 6; round++)
    edges.forEach(([a, b], k) => {
      if (
        !off.includes(k) &&
        ![a, b].some((n) => shape !== "Barramento" && down.includes(n)) &&
        (seen.has(a) || seen.has(b))
      ) {
        seen.add(a);
        seen.add(b);
      }
    });
  const toggle = (k: string, n: number) =>
    set({ [k]: x[k].includes(n) ? x[k].filter((v) => v !== n) : [...x[k], n] });
  const press = (k: string, n: number) => ({
    role: "button",
    tabIndex: 0,
    onClick: () => toggle(k, n),
    onKeyDown: (e) => {
      if (e.key === "Enter") toggle(k, n);
    },
  });
  return (
    <>
      <div className="row">
        {["Estrela", "Anel", "Árvore", "Malha", "Barramento"].map((a) => (
          <button
            className={shape === a ? "active" : ""}
            key={a}
            onClick={() => set({ shape: a, off: [], down: [] })}
          >
            {a}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 520 270" className="net">
        {edges.map(([a, b], k) => (
          <g
            key={k}
            {...press("off", k)}
            aria-label={"Enlace " + (a + 1) + " a " + (b + 1)}
          >
            {[0, 1].map((w) => (
              <line
                key={w}
                x1={pts[a][0]}
                y1={pts[a][1]}
                x2={pts[b][0]}
                y2={pts[b][1]}
                strokeWidth={w ? 3 : 15}
                stroke={
                  !w ? "transparent" : off.includes(k) ? "#df5470" : "#81aaff"
                }
                strokeDasharray={w && off.includes(k) ? "5 6" : ""}
              />
            ))}
          </g>
        ))}
        {pts.map(([a, b], k) => (
          <g key={k} {...press("down", k)} aria-label={"Nó " + (k + 1)}>
            <circle
              cx={a}
              cy={b}
              r="21"
              fill={
                down.includes(k)
                  ? "#df5470"
                  : seen.has(k)
                    ? "#315de3"
                    : "#8590a4"
              }
            />
            <text x={a} y={b + 6} fill="white" textAnchor="middle">
              {k + 1}
            </text>
          </g>
        ))}
      </svg>
      <b>
        {[...seen].filter((n) => !down.includes(n)).length} de 6 nós alcançáveis
        a partir do nó 1 · {off.length} enlaces interrompidos
      </b>
      <p>
        Clique em nós ou enlaces para alternar falhas. O vermelho indica falha e
        o cinza indica isolamento. Selecione novamente a topologia para
        restaurá-la.
      </p>
    </>
  );
}
