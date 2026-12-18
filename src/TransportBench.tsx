import { useState } from "react";
import {
  indices,
  handshake,
  reliable,
  flow,
  reno,
  compare,
  stream,
  services,
  socketKey,
  portKind,
  calls,
  program,
  explanations,
} from "../server/transport";
import { transportLabs } from "./transport";
import "./transport.css";

function Controls({ x, set, fields, reset = {} }: any) {
  return (
    <div className="fields">
      {fields.map(([key, label, min, max, step = 1]: any) => (
        <label key={key}>
          {label}
          {typeof min === "number" ? " · " + x[key] : ""}
          {Array.isArray(min) ? (
            <select
              value={x[key]}
              onChange={(e) => set({ ...reset, [key]: +e.target.value })}
            >
              {min.map((s: string, i: number) => (
                <option key={i} value={i}>
                  {s}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={x[key]}
              onChange={(e) => set({ ...reset, [key]: +e.target.value })}
            />
          )}
        </label>
      ))}
    </div>
  );
}
function Answer({ x, set, label }: any) {
  return (
    <label>
      {label}
      <input
        inputMode="numeric"
        placeholder="Sua resposta"
        value={x.answer}
        onChange={(e) =>
          set({ answer: e.target.value.replace(/\D/g, "").slice(0, 6) })
        }
      />
    </label>
  );
}
function Steps({ x, set, last }: any) {
  return (
    <div className="row">
      <button disabled={!x.step} onClick={() => set({ step: 0 })}>
        Reiniciar
      </button>
      <button disabled={!x.step} onClick={() => set({ step: x.step - 1 })}>
        Voltar
      </button>
      <button
        className="primary"
        disabled={x.step >= last}
        onClick={() => set({ step: x.step + 1 })}
      >
        Avançar
      </button>
      <small>
        Evento {x.step} de {last}
      </small>
    </div>
  );
}
function Handshake({ x, set }: any) {
  const events = handshake(x.client, x.server, x.bytes, x.reset),
    e = events[x.step - 1];
  return (
    <>
      <Controls
        {...{ x, set }}
        reset={{ step: 0, answer: "" }}
        fields={[
          ["client", "SEQ cliente", 0, 9000, 1000],
          ["server", "SEQ servidor", 0, 9000, 1000],
          ["bytes", "Dados (bytes)", 100, 1400, 100],
        ]}
      />
      <div className="row">
        {["Fechar com FIN", "Interromper com RST"].map((s, i) => (
          <button
            key={s}
            className={x.reset === !!i ? "active" : ""}
            onClick={() => set({ reset: !!i, step: 0 })}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="ip-panel">
        <div className="tr-pair">
          <b>
            Cliente
            <br />
            <small>{e?.left ?? "CLOSED"}</small>
          </b>
          <b>
            Servidor
            <br />
            <small>{e?.right ?? "LISTEN"}</small>
          </b>
        </div>
        {events.map((a, j) => (
          <div
            className={"tr-event " + (x.step === j + 1 ? "current" : "")}
            key={j}
          >
            <span>{j + 1}</span>
            {j < x.step ? (
              <strong>
                {a.back ? "◀ ── " : ""}
                {a.flags} {!a.back ? "── ▶" : ""}{" "}
                <small>
                  SEQ {a.seq} · ACK {a.ack ?? "—"} · {a.size} B
                </small>
              </strong>
            ) : (
              <small>···</small>
            )}
          </div>
        ))}
        <p aria-live="polite">
          {e?.description ?? "Avance para enviar o primeiro SYN."}
        </p>
      </div>
      <Steps {...{ x, set }} last={events.length} />
      <Answer {...{ x, set }} label="ACK dos dados · evento 5" />
    </>
  );
}
function Blocks({ values, labels }: any) {
  return (
    <div className="tr-blocks">
      {values.map((v: string, i: number) => (
        <span
          key={i}
          className={v}
          title={
            ["ok", "hold", "lost", "wait"].includes(v)
              ? ["Entregue", "Em espera", "Perdido", "Pendente"][
                  ["ok", "hold", "lost", "wait"].indexOf(v)
                ]
              : v
          }
        >
          {labels?.[i] ?? i + 1}
        </span>
      ))}
    </div>
  );
}
function Reliable({ x, set }: any) {
  const events = reliable(x.mss, x.issue, x.at),
    e = events[x.step - 1];
  return (
    <>
      <Controls
        {...{ x, set }}
        reset={{ step: 0, answer: "" }}
        fields={[
          ["mss", "MSS (bytes)", 100, 1400, 100],
          ["issue", "Evento", ["Normal", "Perda", "Atraso", "Duplicação"]],
          ["at", "Segmento", 1, 8],
        ]}
      />
      <div className="ip-panel">
        <b>Buffer de recepção · ACK {e?.ack ?? 1}</b>
        <Blocks
          values={indices(8).map((i) =>
            i < (e?.delivered ?? 0)
              ? "ok"
              : e?.seen.includes(i + 1)
                ? "hold"
                : e && i + 1 === x.at && x.step >= x.at && x.issue === 1
                  ? "lost"
                  : "wait",
          )}
        />
        <small>
          Verde · entregue　 Amarelo · fora de ordem　 Vermelho · perda
        </small>
        <p aria-live="polite">
          {e
            ? "S" + e.id + " · " + e.kind + " · SEQ " + e.seq
            : "Inicie a transferência"}
        </p>
        <b>
          {(e?.delivered ?? 0) * x.mss} de {8 * x.mss} bytes entregues
        </b>
      </div>
      <Steps {...{ x, set }} last={events.length} />
      <Answer {...{ x, set }} label="SEQ da retransmissão" />
    </>
  );
}
function WindowFlow({ x, set }: any) {
  const f = flow(x.capacity, x.limit, x.actions);
  if (!f)
    return (
      <button onClick={() => set({ actions: [] })}>Reiniciar janela</button>
    );
  return (
    <>
      <Controls
        {...{ x, set }}
        reset={{ actions: [] }}
        fields={[
          ["capacity", "Buffer (MSS)", 1, 8],
          ["limit", "Limite de envio (MSS)", 1, 8],
        ]}
      />
      <div className="ip-panel">
        <b>Emissor · {f.available} MSS disponíveis</b>
        <Blocks
          values={indices(16).map((i) =>
            i < f.acked
              ? "ok"
              : i < f.sent
                ? "hold"
                : i < f.sent + f.available
                  ? "open"
                  : "wait",
          )}
        />
        <small>Confirmado em verde · sem ACK em amarelo · janela em azul</small>
        <p>
          Receptor · {f.used} de {x.capacity} posições ocupadas
        </p>
        <Blocks
          values={indices(x.capacity).map((i) =>
            i < f.used ? "hold" : "wait",
          )}
          labels={indices(x.capacity).map((i) =>
            i < f.used ? f.read + i + 1 : "–",
          )}
        />
        <b aria-live="polite">
          rwnd = {f.advertised} MSS ·{" "}
          {f.advertised === 0
            ? "Janela zero"
            : f.reopened
              ? "Janela reaberta"
              : "Janela aberta"}
        </b>
        <p>
          {f.sent} enviados · {f.acked} confirmados · {f.read} lidos
        </p>
      </div>
      <div className="row">
        {["Enviar segmento", "Anunciar ACK", "Ler segmento"].map((s, i) => (
          <button
            key={s}
            disabled={
              x.actions.length >= 64 ||
              (!i && !f.available) ||
              (i === 2 && !f.used)
            }
            onClick={() => set({ actions: [...x.actions, i] })}
          >
            {s}
          </button>
        ))}
        <button onClick={() => set({ actions: [] })}>Reiniciar</button>
      </div>
      <small>
        Até 16 segmentos e 64 comandos por simulação. Alterar um parâmetro
        reinicia a janela.
      </small>
    </>
  );
}
function Reno({ x, set }: any) {
  const data = reno(x.threshold, x.loss, x.mode),
    peak = Math.max(...data.map((s) => s.cwnd), x.threshold),
    top = Math.ceil(peak / 4) * 4;
  const xy = (r: number, y: number) =>
      34 + 36 * r + "," + (202 - (180 * y) / top),
    hit = data.find((s) => s.round === x.loss)!;
  return (
    <>
      <Controls
        {...{ x, set }}
        reset={{ answer: "" }}
        fields={[
          ["threshold", "Limiar inicial", 2, 16],
          ["mode", "Sinal", ["Sem perda", "Timeout", "3 ACKs duplicados"]],
          ["loss", "Rodada", 1, 14],
        ]}
      />
      <div className="ip-panel">
        <b>Janela em MSS</b>　<span style={{ color: "#62f5dc" }}>● cwnd</span>　
        <span style={{ color: "#ffd47d" }}>┄ ssthresh</span>
        <svg
          viewBox="0 0 565 234"
          width="100%"
          role="img"
          aria-label="Evolução da janela de congestionamento por rodada"
        >
          {indices(5).map((i) => (
            <g key={i}>
              <path d={"M34 " + (202 - 45 * i) + "h504"} stroke="#ffffff30" />
              <text x="3" y={207 - 45 * i} fill="white">
                {(i * top) / 4}
              </text>
            </g>
          ))}
          {indices(15).map((i) => (
            <text
              key={i}
              x={34 + i * 36}
              y="226"
              textAnchor="middle"
              fill="white"
            >
              {i}
            </text>
          ))}
          <polyline
            fill="none"
            points={data.map((s) => xy(s.round, s.ss)).join(" ")}
            stroke="#ffd47d"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
          <polyline
            fill="none"
            points={data.map((s) => xy(s.round, s.cwnd)).join(" ")}
            stroke="#62f5dc"
            strokeWidth="3"
          />
          {data.map((s, i) => (
            <circle
              key={i}
              cx={34 + s.round * 36}
              cy={202 - (180 * s.cwnd) / top}
              r={s.round === x.loss ? 6 : 3}
              fill={s.round === x.loss ? "#ff967b" : "white"}
            >
              <title>
                {s.phase} · {s.cwnd}
              </title>
            </circle>
          ))}
        </svg>
        <p>
          Rodada {x.loss} · {hit.phase}
        </p>
        <b>
          cwnd {hit.cwnd} MSS · ssthresh {hit.ss} MSS
        </b>
      </div>
      <details>
        <summary>Inspecionar rodadas e fases</summary>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Rodada</th>
                <th>Fase</th>
                <th>cwnd</th>
                <th>Limiar</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s, i) => (
                <tr key={i}>
                  <td>{s.round}</td>
                  <td>{s.phase}</td>
                  <td>{s.cwnd}</td>
                  <td>{s.ss}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <Answer {...{ x, set }} label="Novo ssthresh (MSS)" />
    </>
  );
}
function Comparison({ x, set }: any) {
  const { rows, firstPass, repair } = compare(x.rtt, x.spacing, x.loss),
    time = Math.min(repair, x.time),
    labels = indices(10).map((i) => stream(i) + (1 + Math.floor(i / 2)));
  function change(p: any) {
    const next = { ...x, ...p };
    set({
      ...p,
      time: compare(next.rtt, next.spacing, next.loss).firstPass,
      answer: "",
    });
  }
  return (
    <>
      <Controls
        x={x}
        set={change}
        fields={[
          ["rtt", "RTT (ms)", 20, 200, 20],
          ["spacing", "Intervalo (ms)", 1, 30],
          [
            "loss",
            "Bloco perdido",
            ["Sem perda", ...labels.map((l, i) => i + 1 + " · " + l)],
          ],
        ]}
      />
      <div className="ip-panel">
        <div className="tr-pair">
          <b>Fluxos A + B</b>
          <b>{time} ms</b>
        </div>
        <small>
          10 blocos intercalados ·{" "}
          {x.loss ? "perda de " + labels[x.loss - 1] : "sem perda"}
        </small>
        {rows.map((r) => {
          const delivered = r.delivered.filter((t) => t <= time).length,
            received = r.received.filter((t) => t <= time).length;
          return (
            <div className="tr-track" key={r.name}>
              <div className="tr-pair">
                <strong>{r.name}</strong>
                <small>
                  {received} recebidos · {delivered} entregues
                </small>
              </div>
              <Blocks
                labels={labels}
                values={r.delivered.map((t, i) =>
                  t <= time
                    ? "ok"
                    : r.received[i] <= time
                      ? "hold"
                      : i + 1 === x.loss &&
                          time >= x.rtt / 2 + x.loss * x.spacing
                        ? "lost"
                        : "wait",
                )}
              />
            </div>
          );
        })}
        <div className="tr-legend">
          <span>Entregue</span>
          <span>Retido</span>
          <span>Perdido</span>
          <span>Pendente</span>
        </div>
        <label>
          Tempo · {time} de {repair} ms
          <input
            aria-label="Tempo"
            type="range"
            min="0"
            max={repair}
            value={time}
            onChange={(e) => set({ time: +e.target.value })}
          />
        </label>
      </div>
      <div className="row">
        <button onClick={() => set({ time: 0 })}>Início</button>
        <button
          className={time === firstPass ? "active" : ""}
          onClick={() => set({ time: firstPass })}
        >
          Primeira passagem
        </button>
        <button disabled={!x.loss} onClick={() => set({ time: repair })}>
          Após recuperação
        </button>
      </div>
      <p>
        O intervalo representa a disputa pelo enlace. A primeira passagem
        termina em {firstPass} ms.{" "}
        {x.loss
          ? "TCP e QUIC recuperam a perda em " +
            repair +
            " ms. UDP fica sem o bloco."
          : "Todos os blocos chegam em ordem."}
      </p>
      <Answer
        {...{ x, set }}
        label="Blocos entregues pelo QUIC na primeira passagem"
      />
    </>
  );
}
function Numeric({ label, value, onChange }: any) {
  const [draft, edit] = useState<string | null>(null);
  return (
    <label>
      {label}
      <input
        type="number"
        min={1}
        max={65535}
        value={draft ?? value}
        onChange={(e) => {
          const s = e.target.value;
          edit(s);
          if (Number.isInteger(+s) && +s > 0 && +s <= 65535) onChange(+s);
        }}
        onBlur={() => edit(null)}
      />
    </label>
  );
}
function Ports({ x, set }: any) {
  const pair = [x.service, x.port],
    busy = x.connections.some(
      (v: number[]) => socketKey(v) === socketKey(pair),
    ),
    selected = x.connections[x.reply];
  return (
    <>
      <Controls {...{ x, set }} fields={[["service", "Serviço", services]]} />
      <Numeric
        key={x.connections.length}
        label="Porta local"
        value={x.port}
        onChange={(port: number) => set({ port })}
      />
      <p>
        {portKind(x.port)} · {busy ? "Conversa já aberta" : "Disponível"}
      </p>
      <div className="row">
        <button
          className="primary"
          disabled={busy || x.connections.length >= 12}
          onClick={() =>
            set({
              connections: [...x.connections, pair],
              port: Math.min(65535, x.port + 1),
            })
          }
        >
          Abrir conversa
        </button>
        <button onClick={() => set({ connections: [], reply: 0, port: 50001 })}>
          Limpar conversas
        </button>
      </div>
      <div className="ip-panel">
        <b>Conversas simultâneas · {x.connections.length} / 12</b>
        {x.connections.map((v: number[], i: number) => (
          <button
            key={i}
            className="tr-socket"
            aria-pressed={x.reply === i}
            onClick={() => set({ reply: i })}
          >
            {socketKey(v)}
          </button>
        ))}
        <p>
          {selected
            ? "Resposta de " +
              services[selected[0]] +
              " → 192.0.2.10:" +
              selected[1]
            : "Abra uma conversa e selecione a linha que receberá a resposta."}
        </p>
      </div>
    </>
  );
}
function Program({ x, set }: any) {
  const p = program(x.history),
    [notice, say] = useState("");
  if (!p)
    return (
      <button onClick={() => set({ history: [] })}>Reiniciar programa</button>
    );
  function run(i: number) {
    if (!p?.available[i])
      return say(
        "Antes de " +
          calls[i] +
          ", confira as etapas anteriores nos dois lados.",
      );
    if (i === 4 && x.server !== x.client)
      return say("Conexão recusada. Confira a porta de destino.");
    if (i === 6 && !x.message) return say("Digite uma mensagem para enviar.");
    say("");
    set({ history: [...x.history, i] });
  }
  const field = (key: string, value: any) => {
    say("");
    set({ [key]: value, history: [] });
  };
  return (
    <>
      <div className="fields">
        {["server", "client"].map((k, i) => (
          <Numeric
            key={k}
            label={i ? "Destino do cliente" : "Escuta do servidor"}
            value={x[k]}
            onChange={(v: number) => field(k, v)}
          />
        ))}
        <label>
          Mensagem
          <input
            maxLength={40}
            value={x.message}
            onChange={(e) => field("message", e.target.value)}
          />
        </label>
      </div>
      <small>Alterar os parâmetros reinicia o programa de eco.</small>
      {[
        [0, 1, 2, 5, 7, 8, 11],
        [3, 4, 6, 9, 10],
      ].map((group, k) => (
        <div key={k}>
          <p>
            <b>{k ? "Cliente · C" : "Servidor · S"}</b>
          </p>
          <div className="row">
            {group.map((i) => (
              <button key={i} disabled={p.done.has(i)} onClick={() => run(i)}>
                {calls[i]}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="ip-panel" aria-live="polite">
        <b>
          {p.finished
            ? "Programa encerrado"
            : p.done.has(4)
              ? "Conexão estabelecida"
              : "Preparando conexão"}{" "}
          · {x.history.length}/12
        </b>
        <p>
          {notice ||
            explanations[x.history.at(-1)] ||
            "Escolha uma chamada para iniciar."}
        </p>
        <code>{x.history.map((i: number) => calls[i]).join(" → ")}</code>
        {p.done.has(6) && (
          <p>
            Cliente → Servidor · {x.message} (
            {new TextEncoder().encode(x.message).length} bytes)
          </p>
        )}
        {p.done.has(8) && (
          <p>
            Servidor → Cliente ·{" "}
            {p.done.has(9)
              ? "Eco recebido · " + x.message
              : "Aguardando leitura"}
          </p>
        )}
      </div>
      <button
        onClick={() => {
          say("");
          set({ history: x.history.slice(0, -1) });
        }}
        disabled={!x.history.length}
      >
        Desfazer chamada
      </button>
    </>
  );
}
const panels = [
  Handshake,
  Reliable,
  WindowFlow,
  Reno,
  Comparison,
  Ports,
  Program,
];
export function TransportBench({ i, x, set, p }: any) {
  const index = i - 39,
    lab = transportLabs[index],
    Panel = panels[index];
  const [version, bump] = useState(0);
  return (
    <div className="physical ip-lab transport">
      <div className="labhead">
        <span className="tag">Bancada de transporte</span>
        <button
          onClick={() => {
            set(lab.initial);
            bump(version + 1);
          }}
        >
          Restaurar parâmetros
        </button>
      </div>
      <Panel key={version} {...{ x, set }} />
      <div className="call">
        <b>Objetivo da prática</b>
        <div>{lab.task(p.target)}</div>
      </div>
    </div>
  );
}
