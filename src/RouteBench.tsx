import { useState } from "react";
import {
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Send,
  Check,
  Plus,
  Trash2,
} from "lucide-react";
import { seq } from "../server/ip";
import {
  routers,
  links,
  edgeName,
  initialCosts,
  shortest,
  vectors,
  pathText,
  routeTable,
  gateway,
  targets,
  match,
  forwarding,
  lan,
  staticEdges,
  nextHop,
  trace,
  asPaths,
  bgp,
  translations,
  interVlan,
  multicast,
} from "../server/routes";
import { routingLabs } from "./routing";
import "./routing.css";
const change = (values: any[], index: number, v: any) =>
  values.map((s, i) => (index === i ? v : s));
const toggle = (a: number[], k: number) =>
  a.includes(k) ? a.filter((j) => j !== k) : [...a, k];
const metric = (n: number) => (Number.isFinite(n) ? n : "∞");
function Stats({ items }: any) {
  return (
    <div className="metrics">
      {Object.entries(items).map(([label, v]) => (
        <div key={label}>
          <small>{label}</small>
          <b>{String(v)}</b>
        </div>
      ))}
    </div>
  );
}
function Choice({ name, value, labels, edit }: any) {
  return (
    <label>
      {name}
      <select
        aria-label={name}
        value={value}
        onChange={(e) => edit(+e.target.value)}
      >
        {labels.map((s, j) => (
          <option value={j} key={j}>
            {s}
          </option>
        ))}
      </select>
    </label>
  );
}
function Range({ name, value, min, max, edit, step = 1 }: any) {
  return (
    <label>
      {name} · <b>{value}</b>
      <input
        aria-label={name}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => edit(+e.target.value)}
      />
    </label>
  );
}
function Swap({ name, values, value, edit }: any) {
  return (
    <div className="row" aria-label={name}>
      {values.map((s, j) => (
        <button
          key={s}
          className={value === j ? "active" : ""}
          aria-pressed={value === j}
          onClick={() => edit(j)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
function Answer({ x, set, name }: any) {
  return (
    <label>
      {name}
      <input
        aria-label={name}
        inputMode="numeric"
        maxLength={5}
        value={x.answer}
        onChange={(e) => set({ answer: e.target.value.replace(/\D/g, "") })}
      />
    </label>
  );
}
function Steps({ step, max, edit }: any) {
  return (
    <div className="row route-steps">
      <button disabled={!step} onClick={() => edit(0)}>
        Reiniciar
      </button>
      <button
        aria-label="Etapa anterior"
        disabled={!step}
        onClick={() => edit(step - 1)}
      >
        <ChevronLeft />
      </button>
      <b>
        {step} / {max}
      </b>
      <button
        className="primary"
        disabled={step === max}
        onClick={() => edit(step + 1)}
      >
        Avançar
        <ChevronRight />
      </button>
    </div>
  );
}
function Path({ names, current = -1 }: any) {
  return (
    <div className="route-path">
      {names.map((s, i) => (
        <span key={i} className={i === current ? "here" : ""}>
          {s}
        </span>
      ))}
    </div>
  );
}
function Forward({ x, set }: any) {
  const { ttl, dest } = x,
    { frames, selected, delivered } = forwarding(ttl, dest);
  const step = Math.min(x.step, frames.length),
    frame = frames[Math.min(step, frames.length - 1)],
    end = step === frames.length;
  return (
    <>
      <div className="fields">
        <Choice
          name="IP do PC B"
          labels={targets}
          value={dest}
          edit={(dest) => set({ dest, step: 0 })}
        />
        <Range
          name="TTL inicial"
          value={ttl}
          min={1}
          max={16}
          edit={(ttl) => set({ ttl, step: 0 })}
        />
      </div>
      <div className="ip-panel">
        <div className="labhead">
          <b>192.0.2.10 → {targets[dest]}</b>
          <span>IPv4 · sem NAT</span>
        </div>
        <Path names={["PC A", "R1", "R2", "R3", "PC B"]} current={step} />
        <h3>
          {end
            ? delivered
              ? "Entregue ao PC B"
              : "TTL expirado em R" + step + " · ICMP Time Exceeded"
            : frame.from + " → " + frame.to}
        </h3>
        <code>
          {end ? "Último quadro" : "Quadro no enlace"} · {frame.src} →{" "}
          {frame.dst}
        </code>
        <small>
          TTL{" "}
          {end && !delivered
            ? "após decremento · 0"
            : "no quadro · " + frame.ttl}
        </small>
      </div>
      <Steps step={step} max={frames.length} edit={(step) => set({ step })} />
      <h3>Consulta de rota</h3>
      {step === 1 && !end ? (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Prefixo em R1</th>
                <th>Próximo salto</th>
                <th>Decisão</th>
              </tr>
            </thead>
            <tbody>
              {routeTable.map((s, i) => (
                <tr key={s} className={selected === i ? "picked" : ""}>
                  <td>{s}</td>
                  <td>{gateway[i]}</td>
                  <td>
                    {i === selected
                      ? "Prefixo vencedor"
                      : match(targets[dest], s)
                        ? "Menos específico"
                        : "Não corresponde"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>
          {end
            ? delivered
              ? "O IP de destino corresponde ao PC B."
              : "O pacote foi descartado antes do encaminhamento."
            : step === 0
              ? "PC A consulta 192.0.2.0/24. Destino remoto, usa a rota padrão via R1. Avance para consultar os prefixos de R1."
              : step === 2
                ? "R2 consulta 0.0.0.0/0 e encaminha via R3."
                : "R3 encaminha pela rede diretamente conectada de PC B."}
        </p>
      )}
      <small>
        O IP selecionado define a LAN final do cenário. Em R1, os prefixos de
        exemplo compartilham a mesma saída física.
      </small>
      <Answer x={x} set={set} name="TTL recebido pelo PC B" />
    </>
  );
}
function StaticLab({ x, set }: any) {
  const { net, up, node, hop, routes } = x,
    names = ["R1", "R2", "R3"],
    destinations = [...names.map((_, j) => lan(j, net)), "0.0.0.0/0"];
  const edit = (patch) => set({ ...patch, tested: false });
  const replace = routes.filter(([v, d]) => v !== node || d !== x.lan);
  return (
    <>
      <Range
        name="Cenário"
        min={2}
        max={8}
        value={net}
        edit={(net) => edit({ net })}
      />
      <div className="ip-panel">
        <div className="labhead">
          <b>Enlaces entre roteadores</b>
          <span>LANs locais conectadas por padrão</span>
        </div>
        <svg className="staticmap" viewBox="0 0 690 206">
          {staticEdges.map(([a, b], i) => (
            <path
              key={i}
              d={["M115 130L345 42", "M345 42L575 130", "M115 130H575"][i]}
              strokeWidth="5"
              stroke={up[i] ? "#58e3ec" : "#697c9e"}
              strokeDasharray={up[i] ? "" : "10 9"}
            />
          ))}
          {names.map((s, i) => (
            <g
              key={s}
              transform={
                "translate(" +
                (115 + 230 * i) +
                " " +
                (i === 1 ? 42 : 130) +
                ")"
              }
            >
              <circle r="28" fill="#244eb1" stroke="white" strokeWidth="2" />
              <text y="6">{s}</text>
              <text y="58">{lan(i, net)}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="row">
        {staticEdges.map(([a, b], j) => (
          <button
            key={j}
            aria-pressed={up[j]}
            className={up[j] ? "active" : ""}
            onClick={() => edit({ up: change(up, j, !up[j]) })}
          >
            {up[j] && <Check />}
            {names[a]}–{names[b]}
          </button>
        ))}
      </div>
      <h3>Adicionar ou substituir rota</h3>
      <div className="fields">
        <Choice
          name="Roteador"
          value={node}
          labels={names}
          edit={(node) => set({ node, hop: (node + 1) % 3 })}
        />
        <Choice
          name="Destino"
          value={x.lan}
          labels={destinations}
          edit={(lan) => set({ lan })}
        />
        <Choice
          name="Próximo salto"
          value={hop}
          labels={names.map((s, j) =>
            node === j ? "Local" : s + " · " + nextHop(node, j),
          )}
          edit={(hop) => set({ hop })}
        />
      </div>
      <button
        className="primary"
        disabled={node === hop || node === x.lan}
        onClick={() => edit({ routes: [...replace, [node, x.lan, hop]] })}
      >
        <Plus />
        Salvar rota
      </button>
      {(node === hop || node === x.lan) && (
        <p>
          Escolha um próximo salto e uma rede diferentes do próprio roteador.
        </p>
      )}
      {routes.length > 0 && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Em</th>
                <th>Destino</th>
                <th>Via</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {routes.map(([r, d, h], j) => (
                <tr key={j}>
                  <td>{names[r]}</td>
                  <td>{destinations[d]}</td>
                  <td>
                    {names[h]} · {nextHop(r, h)}
                  </td>
                  <td>
                    <button
                      aria-label={"Excluir rota " + (j + 1)}
                      onClick={() =>
                        edit({ routes: routes.filter((_, i) => i !== j) })
                      }
                    >
                      <Trash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p>
        As rotas usam os identificadores das LANs. Mudar o cenário renumera as
        redes automaticamente.
      </p>
      <button onClick={() => set({ tested: true })}>
        <Send />
        Testar ida e volta
      </button>
      {x.tested &&
        [
          [0, 2],
          [2, 0],
        ].map(([a, b]) => {
          const r = trace(a, b, net, up, routes);
          return (
            <div key={a} className="call">
              {a ? "Volta" : "Ida"} · {r.path.map((j) => names[j]).join(" → ")}{" "}
              · {r.reason}
            </div>
          );
        })}
    </>
  );
}
const coords = [
  [65, 172],
  [265, 62],
  [265, 282],
  [525, 62],
  [525, 282],
  [725, 172],
];
function Diagram({
  cost,
  path,
  done,
  changed,
  active,
  source,
  dest,
  rip,
  toggleEdge,
}: any) {
  return (
    <svg
      viewBox="0 0 790 345"
      aria-label="Grafo de seis roteadores"
      className="route-graph"
    >
      <defs>
        <pattern
          id="routing-grid"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <circle cx={2} cy={2} r="1" fill="#799aff" opacity=".25" />
        </pattern>
        <linearGradient id="router" x2="0" y2="1">
          <stop stopColor="#3867be" />
          <stop offset="1" stopColor="#254582" />
        </linearGradient>
      </defs>
      <rect width={790} height={345} fill="url(#routing-grid)" />
      {links.map(([a, b], j) => {
        const [ax, ay] = coords[a],
          [bx, by] = coords[b],
          on = cost[j] > 0,
          chosen = path.some(
            (v, k) =>
              k &&
              ((v === a && path[k - 1] === b) ||
                (v === b && path[k - 1] === a)),
          );
        const color = !on ? "#fa96a6" : chosen ? "#55e7df" : "#637da9";
        const d = "M" + ax + " " + ay + "L" + bx + " " + by;
        return (
          <g
            key={j}
            tabIndex={0}
            role="button"
            aria-label={"Alternar " + edgeName(j)}
            onClick={() => toggleEdge(j)}
            onKeyDown={(e) => {
              if (e.key === "Enter") toggleEdge(j);
            }}
          >
            <path
              d={d}
              stroke={color}
              strokeWidth={chosen ? 6 : 3}
              strokeDasharray={on ? "" : "9 9"}
            />
            <path d={d} stroke="transparent" strokeWidth={26} />
            <g
              transform={
                "translate(" + (ax + bx) / 2 + " " + (ay + by) / 2 + ")"
              }
            >
              <rect
                x="-22"
                y="-16"
                width="44"
                height="32"
                rx="10"
                fill="#132a4f"
                stroke={color}
                strokeWidth="2"
              />
              <text y="6">{!on ? "×" : rip ? 1 : cost[j]}</text>
            </g>
          </g>
        );
      })}
      {coords.map(([a, b], j) => {
        const color =
          active === j
            ? "#ffc674"
            : done.includes(j)
              ? "#63eee1"
              : changed.includes(j)
                ? "#bc9dff"
                : "#94b6ef";
        return (
          <g key={j} transform={"translate(" + a + " " + b + ")"}>
            <circle r={38} fill={color} opacity=".13" />
            <circle r="29" stroke={color} strokeWidth="3" fill="url(#router)" />
            <text className="nodeletter" y="8">
              {routers[j]}
            </text>
            {(source === j || dest === j) && (
              <text y={b > 220 ? -43 : 54} className="graphlabel">
                {source === j ? "Origem" : "Destino"}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
function Algorithm({ x, set, rip }: any) {
  const { cost, source, dest } = x,
    steps = rip ? vectors(cost) : shortest(cost, source);
  const max = steps.length - 1,
    step = Math.min(x.step, max),
    state: any = steps[step],
    finished = step === max;
  const path = rip ? state.paths[source][dest] : state.paths[dest],
    value = rip ? state.dist[source][dest] : state.dist[dest];
  const edit = (patch) => set({ ...patch, step: 0, answer: "" });
  function toggleEdge(j: number) {
    edit({ cost: change(cost, j, cost[j] ? 0 : rip ? 1 : initialCosts[j]) });
  }
  const active = rip ? -1 : state.active;
  const changed = rip
    ? state.changes.filter(([a]) => a === source).map(([, b]) => b)
    : state.changed;
  const done = rip ? [] : state.done;
  function endpoint(v: number, first: boolean) {
    edit(
      first
        ? { source: v, dest: v === dest ? source : dest }
        : { dest: v, source: v === source ? dest : source },
    );
  }
  return (
    <>
      <div className="fields">
        {["Origem", "Destino"].map((s, j) => (
          <Choice
            key={s}
            name={s}
            labels={routers}
            value={j ? dest : source}
            edit={(v) => endpoint(v, !j)}
          />
        ))}
      </div>
      <div className="ip-panel">
        <div className="labhead">
          <b>
            {rip ? "Vetor de distância" : "Estado de enlace"} ·{" "}
            {rip ? "RIP" : "OSPF"}
          </b>
          <span>
            {finished
              ? rip
                ? "Convergência confirmada"
                : "Cálculo concluído"
              : step
                ? rip
                  ? "Rodada " + step
                  : "Nó atual · " + routers[active]
                : "Estado inicial"}
          </span>
        </div>
        <Diagram
          {...{
            cost,
            path,
            done,
            changed,
            active,
            source,
            dest,
            rip,
            toggleEdge,
          }}
        />
        <div className="labhead">
          <span>Turquesa · caminho atual</span>
          <span>Lilás · atualizado</span>
          <span>Rosa · enlace inativo</span>
        </div>
        <small>
          Toque no número de um enlace para removê-lo ou restaurá-lo.{" "}
          {rip
            ? "Cada enlace ativo vale um salto."
            : "Anel amarelo indica o nó atual. Anel turquesa indica um nó confirmado."}
        </small>
      </div>
      {!rip && (
        <div className="route-costs">
          {cost.map((v, j) => (
            <label key={j}>
              {edgeName(j)}
              <select
                aria-label={"Custo " + edgeName(j)}
                value={v}
                onChange={(e) =>
                  edit({ cost: change(cost, j, +e.target.value) })
                }
              >
                {seq(21).map((k) => (
                  <option key={k} value={k}>
                    {k || "Off"}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
      <Steps step={step} max={max} edit={(step) => set({ step })} />
      <Stats
        items={{
          "Caminho atual": path.length
            ? pathText(path)
            : finished
              ? "Sem rota"
              : "Ainda desconhecido",
          [rip ? "Saltos" : "Custo acumulado"]:
            rip && value === 16 ? "16 · infinito" : metric(value),
          "Próximo salto": routers[path[1]] || "—",
        }}
      />
      <div className="call" aria-live="polite">
        {step === 0
          ? rip
            ? "Cada nó só conhece sua própria distância. Avance para trocar os primeiros vetores."
            : "A origem começa em zero. Os demais custos são infinitos."
          : rip
            ? state.changes.length
              ? state.changes.length +
                " entradas melhoraram na rodada. Destinos atualizados em " +
                routers[source] +
                ": " +
                (changed.map((j) => routers[j]).join(", ") || "nenhum") +
                "."
              : "Nenhuma distância mudou. Os vetores convergiram."
            : "Nó " +
              routers[active] +
              " confirmado com custo " +
              state.dist[active] +
              ". Destinos melhorados: " +
              (changed.map((j) => routers[j]).join(", ") || "nenhum") +
              "."}
      </div>
      {rip ? (
        <>
          <h3>Vetores anunciados</h3>
          <small>
            Linhas · roteador que anuncia. Colunas · destino. Destaque para as
            atualizações.
          </small>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>De / Para</th>
                  {routers.map((n) => (
                    <th key={n}>{n}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {state.dist.map((r, j) => (
                  <tr key={j}>
                    <th>{routers[j]}</th>
                    {r.map((d, k) => (
                      <td
                        key={k}
                        className={
                          state.changes.some(([a, b]) => a === j && b === k)
                            ? "picked"
                            : ""
                        }
                      >
                        {d}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
      <h3>Tabela de {routers[source]}</h3>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Destino</th>
              <th>Via</th>
              <th>{rip ? "Saltos" : "Custo"}</th>
              <th>Caminho</th>
              {!rip && <th>Estado</th>}
            </tr>
          </thead>
          <tbody>
            {routers.map((name, j) => {
              const route = rip ? state.paths[source][j] : state.paths[j];
              return (
                <tr key={name} className={j === dest ? "picked" : ""}>
                  <td>{name}</td>
                  <td>{routers[route[1]] || "—"}</td>
                  <td>{metric(rip ? state.dist[source][j] : state.dist[j])}</td>
                  <td>{route.length ? pathText(route) : "—"}</td>
                  {!rip && (
                    <td>
                      {done.includes(j)
                        ? "Confirmado"
                        : finished
                          ? "Inalcançável"
                          : "Pendente"}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <small>
        {rip
          ? "Rodadas síncronas a partir do zero. O modelo não simula temporizadores nem a contagem ao infinito."
          : "Custos simétricos, uma área e um caminho por destino. Em empate permanece o primeiro caminho encontrado."}{" "}
        Alterações no grafo reiniciam o cálculo.
      </small>
      <Answer
        x={x}
        set={set}
        name={rip ? "Distância final em saltos" : "Custo mínimo"}
      />
    </>
  );
}

function Bgp({ x, set }: any) {
  const { prefs, enabled, loop } = x,
    { paths, best } = bgp(prefs, enabled, loop);
  return (
    <>
      <div className="ip-panel">
        <div className="labhead">
          <b>AS 64500</b>
          <span>Prefixo · 203.0.113.0/24</span>
        </div>
        {paths.map((path, j) => (
          <div className={"bgp-path " + (j === best ? "winning" : "")} key={j}>
            <small>
              {!enabled[j]
                ? "Retirado"
                : loop[j]
                  ? "Loop rejeitado"
                  : best === j
                    ? "Selecionado"
                    : "Alternativo"}{" "}
              · preferência {prefs[j]}
            </small>
            <Path
              names={[64500, ...path].map((n) => "AS " + n)}
              current={best === j ? 1 : -1}
            />
          </div>
        ))}
      </div>
      <div className="bgp-config">
        {prefs.map((v, i) => (
          <div key={i}>
            <b>Vizinho {asPaths[i][0]}</b>
            <Range
              name={"LOCAL_PREF " + (i + 1)}
              min={0}
              max={250}
              value={v}
              step={10}
              edit={(n) => set({ prefs: change(prefs, i, n) })}
            />
            {["enabled", "loop"].map((k, j) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={x[k][i]}
                  onChange={() => set({ [k]: change(x[k], i, !x[k][i]) })}
                />
                {j ? "Incluir AS local" : "Anúncio ativo"}
              </label>
            ))}
          </div>
        ))}
      </div>
      <div className="call">
        {best === -1
          ? "Nenhuma rota elegível."
          : "Saída pelo AS " +
            paths[best][0] +
            " · preferência " +
            prefs[best] +
            " · " +
            paths[best].length +
            " AS no caminho."}
      </div>
      <small>
        AS_PATH lido da esquerda para a direita a partir do vizinho. LOCAL_PREF
        é atribuído localmente. Modelo com dois critérios e desempate pela ordem
        dos anúncios.
      </small>
      <Answer x={x} set={set} name="AS de saída" />
    </>
  );
}
function Nat({ x, set }: any) {
  const { events, host, port, pat } = x,
    rows = translations(events, pat),
    active = rows[x.reply];
  const exists = events.some(([a, b]) => a === host && b === port),
    full =
      !pat &&
      new Set(events.map(([h]) => h)).size >= 2 &&
      !events.some(([h]) => h === host);
  return (
    <>
      <Swap
        name="Tradução"
        values={["NAT básico", "PAT"]}
        value={+pat}
        edit={(v) => set({ pat: !!v, events: [], reply: 0 })}
      />
      <div className="fields">
        <Choice
          name="Cliente"
          labels={seq(8).map((n) => "PC " + (n + 1))}
          value={host - 1}
          edit={(n) => set({ host: n + 1 })}
        />
        <Range
          name="Porta de origem"
          min={1024}
          max={65535}
          value={port}
          edit={(port) => set({ port })}
        />
      </div>
      <div className="row">
        <button disabled={port === 5000} onClick={() => set({ port: 5000 })}>
          Usar porta 5000
        </button>
        <button
          className="primary"
          disabled={exists || full || events.length >= 16}
          onClick={() =>
            set({ events: [...events, [host, port]], reply: events.length })
          }
        >
          <Plus />
          Abrir conexão
        </button>
        <button onClick={() => set({ events: [], reply: 0 })}>
          Limpar tabela
        </button>
      </div>
      <p>
        {full
          ? "Endereços externos esgotados. O NAT básico dispõe de dois IPs."
          : exists
            ? "A conexão já está registrada. Escolha outro PC ou porta."
            : "Servidor de destino · 198.51.100.10:443"}
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Antes</th>
              <th>Depois</th>
              <th>Resposta</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr className={i === x.reply ? "picked" : ""} key={i}>
                <td>PC {r.host}</td>
                <td>
                  10.0.0.{r.host}:{r.port}
                </td>
                <td>
                  {r.external}:{r.mapped}
                </td>
                <td>
                  <button onClick={() => set({ reply: i })}>
                    Retorno {i + 1}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {active && (
        <div className="ip-panel">
          <b>Resposta TCP</b>
          <Path
            names={[
              "Servidor",
              active.external + ":" + active.mapped,
              "PC " + active.host,
            ]}
            current={2}
          />
          <code>
            Destino interno · 10.0.0.{active.host}:{active.port}
          </code>
        </div>
      )}
      <small>
        Até 16 conexões. A troca de modo apaga as associações. O modelo usa
        endereços de documentação e não envia tráfego.
      </small>
    </>
  );
}
function Inter({ x, set }: any) {
  const edit = (patch) => set({ ...patch, tested: false }),
    result = interVlan(x);
  return (
    <>
      <Swap
        name="Equipamento"
        values={["Roteador e trunk", "Switch de camada 3"]}
        value={x.mode}
        edit={(mode) => edit({ mode })}
      />
      <div className="ip-panel">
        <Path
          names={[
            "PC A · VLAN " + x.left,
            "SW1",
            x.mode ? "SVIs" : "R1",
            "SW1",
            "PC B · VLAN " + x.right,
          ]}
          current={x.tested && result === "Entrega entre VLANs" ? 4 : 0}
        />
        <small>
          PC A · 10.0.{x.left}.10/24　 PC B · 10.0.{x.right}.20/24
        </small>
      </div>
      <div className="fields">
        {["left", "right"].map((key, j) => {
          const gw = j ? "gb" : "ga",
            pc = j ? "B" : "A";
          return (
            <div className="call" key={key}>
              <Choice
                name={"VLAN de " + pc}
                labels={seq(8).map((i) => "VLAN " + (i + 2))}
                value={x[key] - 2}
                edit={(v) => edit({ [key]: v + 2 })}
              />
              <Choice
                name={"Gateway de " + pc}
                labels={seq(8).map((i) => "10.0." + (i + 2) + ".1")}
                value={x[gw] - 2}
                edit={(v) => edit({ [gw]: v + 2 })}
              />
              <label>
                <input
                  type="checkbox"
                  checked={x.ports[j]}
                  onChange={() =>
                    edit({ ports: change(x.ports, j, !x.ports[j]) })
                  }
                />
                {x.mode ? "SVI" : "Subinterface"} VLAN {x[key]} ativa
              </label>
            </div>
          );
        })}
      </div>
      {x.mode ? (
        <label>
          <input
            type="checkbox"
            checked={x.routing}
            onChange={() => edit({ routing: !x.routing })}
          />
          Habilitar roteamento IP no switch
        </label>
      ) : (
        <>
          <b>VLANs permitidas no trunk</b>
          <div className="row">
            {seq(8).map((n) => (
              <button
                key={n}
                aria-pressed={x.allowed.includes(n + 2)}
                className={x.allowed.includes(n + 2) ? "active" : ""}
                onClick={() => edit({ allowed: toggle(x.allowed, n + 2) })}
              >
                {n + 2}
              </button>
            ))}
          </div>
        </>
      )}
      <button className="primary" onClick={() => set({ tested: true })}>
        <Send />
        Testar entrega
      </button>
      {x.tested && (
        <div role="status" className="call">
          {result}
          {result === "Entrega entre VLANs" &&
            (x.mode
              ? " · o switch encaminhou internamente entre as SVIs."
              : " · quadro recebido com VID " +
                x.left +
                " e reenviado com VID " +
                x.right +
                ".")}
        </div>
      )}
    </>
  );
}
function Multicast({ x, set }: any) {
  const { groups, group, v6, sent } = x,
    { receivers, branches, regions, copies } = multicast(groups, group);
  const edit = (patch) => set({ ...patch, sent: false });
  const address = (n) => (v6 ? "ff15::" + n : "239.1.1." + n);
  return (
    <>
      <Swap
        name="Protocolo"
        values={["IGMP · IPv4", "MLD · IPv6"]}
        value={+v6}
        edit={(v) => edit({ v6: !!v })}
      />
      <Choice
        name="Grupo de destino"
        value={group - 1}
        labels={[1, 2].map((i) => "Grupo " + i + " · " + address(i))}
        edit={(v) => edit({ group: v + 1 })}
      />
      <div className="ip-panel">
        <svg
          className="route-graph"
          viewBox="0 0 800 342"
          role="img"
          aria-label="Árvore de distribuição multicast"
        >
          {[[0], regions, branches, receivers].map((members, level) =>
            seq(2 ** level).map((j) => {
              const width = 800 / 2 ** level,
                cx = (j + 0.5) * width,
                cy = 36 + level * 90,
                on = members.includes(j),
                prev = (Math.floor(j / 2) + 0.5) * width * 2;
              return (
                <g key={level + "-" + j}>
                  {level > 0 && (
                    <path
                      d={
                        "M" +
                        prev +
                        " " +
                        (cy - 66) +
                        "L" +
                        cx +
                        " " +
                        (cy - 25)
                      }
                      stroke={on && sent ? "#5bf0dc" : "#4c658d"}
                      strokeWidth={on && sent ? 5 : 2}
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r="25"
                    fill={on ? "#185783" : "#263951"}
                    stroke={on ? "#6af5e7" : "#587699"}
                    strokeWidth="2"
                  />
                  <text x={cx} y={cy + 6}>
                    {level === 0
                      ? "S"
                      : level === 3
                        ? j + 1
                        : "R" + (2 ** level - 1 + j)}
                  </text>
                </g>
              );
            }),
          )}
        </svg>
        <small>
          S · emissor　 R · roteador　 1–8 · assinantes. Os enlaces ativos
          aparecem após o envio.
        </small>
      </div>
      <div className="route-subs">
        {groups.map((v, j) => (
          <Choice
            key={j}
            name={"Host " + (j + 1)}
            value={v}
            labels={["Fora", "Grupo 1", "Grupo 2"]}
            edit={(n) => edit({ groups: change(groups, j, n) })}
          />
        ))}
      </div>
      <button className="primary" onClick={() => set({ sent: true })}>
        <Send />
        Enviar ao grupo
      </button>
      {sent && (
        <Stats
          items={{
            Receptores: receivers.length,
            "Cópias unicast nos enlaces": receivers.length * 3,
            "Transmissões poupadas": receivers.length * 3 - copies,
          }}
        />
      )}
      <p>
        Um grupo por receptor, em enlaces individuais. O cálculo começa no
        emissor S e desconsidera as mensagens de controle.
      </p>
      <Answer
        x={x}
        set={set}
        name="Total de transmissões multicast nos enlaces"
      />
    </>
  );
}
const panels = [
  Forward,
  StaticLab,
  Algorithm,
  Algorithm,
  Bgp,
  Nat,
  Inter,
  Multicast,
];
export function RouteBench({ i, x, set, p }: any) {
  const index = i - 31,
    lab = routingLabs[index],
    Panel = panels[index];
  return (
    <div className="physical ip-lab routing">
      <div className="labhead">
        <span className="tag">Bancada de roteamento</span>
        <button onClick={() => set(lab.initial)}>
          <RotateCcw />
          Restaurar parâmetros
        </button>
      </div>
      <Panel x={x} set={set} rip={index === 2} />
      <div className="call">
        <b>Objetivo da prática</b>
        <div>{lab.task(p.target)}</div>
      </div>
    </div>
  );
}
