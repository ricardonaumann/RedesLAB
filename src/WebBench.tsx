import {
  Monitor,
  Server,
  Globe,
  Network,
  Database,
  ArrowRight,
} from "lucide-react";
import {
  nodes,
  dns,
  records,
  checks,
  methods,
  statuses,
  reasons,
  http,
  payload,
  waterfall,
  edges,
  cdn,
  durations,
  strategies,
  balance,
  rest,
} from "../server/web";
import { webLabs } from "./web";
import "./web.css";

function select(
  label: string,
  value: number,
  list: (string | number)[],
  change: (v: number) => void,
) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(+e.target.value)}>
        {list.map((v, i) => (
          <option key={i} value={i}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
}
function range(
  label: string,
  value: number,
  min: number,
  max: number,
  step: number,
  change: (v: number) => void,
) {
  return (
    <label>
      {label} · {value}
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  );
}
function field(label: string, value: string, change: (s: string) => void) {
  return (
    <label>
      {label}
      <input
        maxLength={120}
        value={value}
        onChange={(e) => change(e.target.value)}
        spellCheck={false}
      />
    </label>
  );
}
function Answer({ x, set, label }: any) {
  return (
    <label>
      {label}
      <input
        placeholder="Sua resposta"
        inputMode="numeric"
        value={x.answer}
        onChange={(e) =>
          set({ answer: e.target.value.replace(/\D/g, "").slice(0, 5) })
        }
      />
    </label>
  );
}
function Ttl({ x, set }: any) {
  return range("TTL (s)", x.ttl, 20, 80, 10, (ttl) =>
    set({ ttl, actions: [], answer: "" }),
  );
}
function Stats({ items }: { items: [string, string | number][] }) {
  return (
    <div className="w-stats">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
function Dns({ x, set }: any) {
  const d = dns(x.site, x.ttl, x.actions);
  if (!d)
    return <button onClick={() => set({ actions: [] })}>Reiniciar</button>;
  const last = d.trace.at(-1),
    icons = [Monitor, Server, Globe, Network, Database];
  const push = (v: number, n = 1) =>
    set({ actions: [...x.actions, ...Array(n).fill(v)] });
  const left = (d.step ? d.hit : d.remaining > 0) ? 2 - d.step : 8 - d.step;
  return (
    <>
      <div className="fields">
        {select(
          "Nome consultado",
          x.site,
          ["www.redes.test", "www.campus.test", "www.lab.test"],
          (site) => set({ site, actions: [], answer: "" }),
        )}
        <Ttl {...{ x, set }} />
      </div>
      <div className="ip-panel">
        <div className="w-between">
          <strong>Consulta A · {d.host}</strong>
          <span className="w-time">T + {d.now} s</span>
        </div>
        <div className="w-nodes">
          {nodes.map((name, i) => {
            const Icon = icons[i];
            return (
              <div
                key={name}
                className={
                  last?.[1] === i ? "to" : last?.[0] === i ? "from" : ""
                }
              >
                <span>
                  <Icon size={22} />
                </span>
                {name}
              </div>
            );
          })}
        </div>
        <div className="w-route" aria-live="polite">
          {last ? (
            <>
              <b>
                {nodes[last[0]]} <ArrowRight size={17} /> {nodes[last[1]]}
              </b>
              <div>{last[2]}</div>
            </>
          ) : (
            <>Avance para enviar a primeira consulta ao resolvedor.</>
          )}
        </div>
        <Stats
          items={[
            [
              "Cache do resolvedor",
              d.remaining
                ? d.remaining + " s"
                : d.results.length
                  ? "Expirado"
                  : "Vazio",
            ],
            ["Consultas externas", d.requests],
            ["Buscas concluídas", d.results.length],
          ]}
        />
        <div className="w-tags">
          {d.results.map((s, i) => (
            <span key={i} className={s === "HIT" ? "fresh" : ""}>
              {i + 1} · {s}
            </span>
          ))}
          {!d.results.length && (
            <small>MISS · busca externa　 HIT · resposta em cache</small>
          )}
        </div>
      </div>
      <div className="row">
        <button
          className="primary"
          disabled={x.actions.length + left > 64}
          onClick={() => push(0)}
        >
          Próxima etapa
        </button>
        <button
          disabled={x.actions.length + left > 64}
          onClick={() => push(0, left)}
        >
          {d.step ? "Concluir consulta" : "Consulta completa"}
        </button>
        <button
          disabled={!!d.step || x.actions.length >= 64}
          onClick={() => push(1)}
        >
          +10 s
        </button>
        <button
          disabled={!!d.step || !d.remaining || x.actions.length >= 64}
          onClick={() => push(2)}
        >
          Avançar um TTL
        </button>
        <button onClick={() => set({ actions: [], answer: "" })}>
          Reiniciar
        </button>
      </div>
      <ol className="w-log">
        {d.trace.map(([a, b, msg], i) => (
          <li key={i}>
            <b>
              {nodes[a]} → {nodes[b]}
            </b>{" "}
            · {msg}
          </li>
        ))}
      </ol>
      <Answer {...{ x, set }} label="Consultas externas no total" />
    </>
  );
}
function Zone({ x, set, t }: any) {
  const valid = checks(x.values, t);
  return (
    <>
      <p>Zona direta · redes.test.　 |　 Reversa · {t}.2.0.192.in-addr.arpa.</p>
      {records.map(([name, type, help], i) => (
        <div className="w-record" key={type}>
          <strong>
            {name} · {type}
          </strong>
          {field(help, x.values[i], (s) =>
            set({
              tested: false,
              values: x.values.map((v: string, j: number) => (i === j ? s : v)),
            }),
          )}
          <b>{x.tested ? (valid[i] ? "✓ OK" : "Rever") : ""}</b>
        </div>
      ))}
      <button className="primary" onClick={() => set({ tested: true })}>
        Validar registros
      </button>
      {x.tested && (
        <div className="call">
          {valid.filter(Boolean).length} de 8 registros conforme o roteiro.{" "}
          {valid[2] && valid[0]
            ? "www → app → " + x.values[0]
            : "Confira o alias e o endereço IPv4."}
        </div>
      )}
    </>
  );
}
function Http({ x, set }: any) {
  const edit = (patch: any) => set({ ...patch, checked: false }),
    code = http(x),
    status = statuses[x.status],
    correct =
      code === status &&
      (status !== 201 || payload(x.body) === payload(x.response));
  const size = (s: string) => new TextEncoder().encode(s).length;
  return (
    <>
      <div className="fields">
        {select("Método", x.method, methods, (method) => edit({ method }))}
        {field("Caminho", x.path, (path) => edit({ path }))}
        {field("Host", x.host, (host) => edit({ host }))}
        {select(
          "Content-Type",
          x.type,
          ["text/plain", "application/json"],
          (type) => edit({ type }),
        )}
      </div>
      {field("Corpo da requisição", x.body, (body) => edit({ body }))}
      <div className="fields">
        {select(
          "Status da resposta",
          x.status,
          statuses.map((s, i) => s + " " + reasons[i]),
          (status) => edit({ status }),
        )}
        {field("Corpo da resposta", x.response, (response) =>
          edit({ response }),
        )}
      </div>
      <div className="ip-panel">
        <small>Cliente → Servidor</small>
        <pre>
          {methods[x.method]} {x.path} HTTP/1.1{"\n"}Host: {x.host}
          {"\n"}Content-Type: {x.type ? "application/json" : "text/plain"}
          {"\n"}Content-Length: {size(x.body)}
          {"\n\n"}
          {x.body}
        </pre>
        <small>Servidor → Cliente · sua proposta</small>
        <pre>
          HTTP/1.1 {status} {reasons[x.status]}
          {"\n"}
          {status !== 204
            ? "Content-Type: application/json\nContent-Length: " +
              size(x.response) +
              "\n\n" +
              x.response
            : ""}
        </pre>
      </div>
      <button className="primary" onClick={() => set({ checked: true })}>
        Conferir troca
      </button>
      {x.checked && (
        <p role="status">
          Servidor simulado · {code} {reasons[statuses.indexOf(code)]} ·{" "}
          {correct
            ? "Status compatível com a requisição."
            : "Revise o status ou o nome devolvido."}
        </p>
      )}
    </>
  );
}
function Versions({ x, set }: any) {
  const data = waterfall(x.count, x.rtt, x.lanes, x.loss),
    max = Math.max(...data.map((d) => d.total));
  const edit = (p: any) => set({ ...p, answer: "" });
  return (
    <>
      <div className="fields">
        {range("Recursos", x.count, 2, 10, 1, (count) =>
          edit({ count, loss: Math.min(count, x.loss) }),
        )}
        {range("RTT (ms)", x.rtt, 20, 150, 10, (rtt) => edit({ rtt }))}
        {range("Conexões HTTP/1.1", x.lanes, 1, 4, 1, (lanes) =>
          edit({ lanes }),
        )}
        {select(
          "Perda",
          x.loss,
          [
            "Sem perda",
            ...Array.from({ length: x.count }, (_, i) => "Recurso " + (i + 1)),
          ],
          (loss) => edit({ loss }),
        )}
      </div>
      <div className="ip-panel">
        <small>
          Tempo comum de 0 a {max} ms · em amarelo, espera pela recuperação
        </small>
        {data.map((d) => (
          <div key={d.name} className="w-chart">
            <div className="w-between">
              <b>
                {d.name} · {d.total} ms
              </b>
              <small>
                {d.sockets} {d.sockets === 1 ? "conexão" : "conexões"} ·{" "}
                {d.early} até {x.rtt + 5 * (x.count - 1)} ms
              </small>
            </div>
            {d.rows.map((r, i) => (
              <div className="w-bar" key={i}>
                <small>
                  R{i + 1} · C{r.lane}
                </small>
                <div>
                  <i
                    style={{
                      left: (r.start / max) * 100 + "%",
                      width: ((r.ready - r.start) / max) * 100 + "%",
                    }}
                  />
                  <i
                    style={{
                      left: (r.ready / max) * 100 + "%",
                      width: ((r.end - r.ready) / max) * 100 + "%",
                    }}
                  />
                </div>
                <small>{r.end} ms</small>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p>
        R indica o recurso e C a conexão. HTTP/1.1 espera a resposta anterior em
        cada conexão. Nos fluxos multiplexados, os pacotes chegam com intervalo
        de 5 ms.
      </p>
      <Answer {...{ x, set }} label="Recursos HTTP/2 disponíveis até 125 ms" />
    </>
  );
}
function Cdn({ x, set }: any) {
  const d = cdn(x.ttl, x.actions);
  return (
    <>
      <Ttl {...{ x, set }} />
      <div className="ip-panel">
        <b>Origem · /campus.webp</b>
        <Stats
          items={edges.map((name, i) => [
            name,
            d.remaining[i] ? d.remaining[i] + " s" : "Sem cópia válida",
          ])}
        />
        <Stats
          items={[
            ["Origem", d.origin],
            ["Acertos", d.hits],
            ["Tempo acumulado", d.total + " ms"],
          ]}
        />
        <small>Último evento</small>
        <div>{d.log.at(-1) ?? "Escolha a borda para solicitar a imagem."}</div>
      </div>
      <div className="row">
        {[...edges, "+10 s"].map((s, i) => (
          <button
            key={i}
            disabled={x.actions.length >= 32}
            onClick={() => set({ actions: [...x.actions, i] })}
          >
            {s}
          </button>
        ))}
        <button onClick={() => set({ actions: [], answer: "" })}>
          Limpar cache
        </button>
      </div>
      <ol className="w-log">
        {d.log.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <Answer {...{ x, set }} label="Acessos à origem" />
    </>
  );
}
function Balance({ x, set }: any) {
  const d = balance(x.mode, x.down, x.count);
  return (
    <>
      <div className="fields">
        {select("Estratégia", x.mode, strategies, (mode) =>
          set({ mode, count: 0, answer: "" }),
        )}
        {select(
          "Servidor indisponível",
          x.down,
          ["Nenhum", "A", "B", "C"],
          (down) => set({ down, count: 0, answer: "" }),
        )}
      </div>
      <div className="ip-panel">
        <b>{x.count} requisições · uma por segundo</b>
        {["A", "B", "C"].map((s, i) => (
          <div className="w-chart" key={s}>
            <div className="w-between">
              <strong>
                Servidor {s} · {durations[i]} s
              </strong>
              <small>
                {x.down === i + 1
                  ? "Fora de serviço"
                  : d.totals[i] + " recebidas · " + d.active[i] + " ativas"}
              </small>
            </div>
            <div className="w-load">
              <div
                style={{ width: (d.active[i] / durations[i]) * 100 + "%" }}
              />
            </div>
          </div>
        ))}
        <small>Destino em ordem de chegada</small>
        <div className="w-tags">
          {d.jobs.map((j, i) => (
            <span key={i}>
              {i + 1} → {"ABC"[j.id]}
            </span>
          ))}
        </div>
      </div>
      <div className="row">
        <button
          className="primary"
          disabled={x.count >= 24}
          onClick={() => set({ count: x.count + 1 })}
        >
          Enviar requisição
        </button>
        <button
          disabled={x.count > 20}
          onClick={() => set({ count: x.count + 4 })}
        >
          Enviar quatro
        </button>
        <button onClick={() => set({ count: 0, answer: "" })}>Reiniciar</button>
      </div>
      <Answer {...{ x, set }} label="Total recebido por A" />
    </>
  );
}
function Api({ x, set }: any) {
  const log = rest(x.history),
    last = log.at(-1);
  return (
    <>
      <div className="fields">
        {select("Método", x.method, methods, (method) => set({ method }))}
        {range("ID da turma", x.id, 1, 8, 1, (id) => set({ id }))}
      </div>
      {field("JSON para POST e PUT", x.body, (body) => set({ body }))}
      <div className="ip-panel">
        <b>
          {methods[x.method]} /turmas{x.method === 1 ? "" : "/" + x.id}
        </b>
        <pre>
          {x.method === 1 || x.method === 2
            ? payload(x.body)
              ? JSON.stringify({ id: x.id, nome: payload(x.body) }, null, 2)
              : "Informe um JSON válido com nome de 1 a 32 caracteres."
            : "Sem corpo"}
        </pre>
        <small>Última resposta</small>
        <pre aria-live="polite">
          {last
            ? last.status + " · " + (last.json || "Sem conteúdo")
            : "Aguardando envio"}
        </pre>
      </div>
      <div className="row">
        <button
          className="primary"
          disabled={x.history.length >= 24}
          onClick={() =>
            set({ history: [...x.history, [x.method, x.id, x.body]] })
          }
        >
          Enviar requisição
        </button>
        <button onClick={() => set({ history: [] })}>Limpar simulação</button>
      </div>
      <ol className="w-log">
        {log.map((r, i) => (
          <li key={i}>
            {methods[r.method]} · ID {r.id} → {r.status} {r.json}
          </li>
        ))}
      </ol>
    </>
  );
}
const panels = [Dns, Zone, Http, Versions, Cdn, Balance, Api];
export function WebBench({ i, x, set, p }: any) {
  const lab = webLabs[i - 46],
    Panel = panels[i - 46];
  return (
    <div className="physical ip-lab web-lab">
      <div className="labhead">
        <span className="tag">Camada de aplicação</span>
        <button onClick={() => set(lab.initial)}>Restaurar parâmetros</button>
      </div>
      <Panel {...{ x, set, t: p.target }} />
      <div className="call">
        <b>Objetivo da prática</b>
        <div>{lab.task(p.target)}</div>
      </div>
    </div>
  );
}
