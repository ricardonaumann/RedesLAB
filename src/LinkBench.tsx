import { Send, RotateCcw, ArrowLeftRight, Play } from "lucide-react";
import {
  addressKind,
  broadcast,
  collision,
  detection,
  edgeName,
  edges,
  frame,
  hex,
  mac,
  port,
  seq,
  station,
  switching,
  tree,
  vlanTest,
} from "../server/ethernet";
import { enlace } from "./enlace";
import "./enlace.css";

const replaceAt = (v: any[], j: number, a: any) =>
  v.map((b, i) => (i === j ? a : b));
const toggle = (v: number[], i: number) =>
  v.includes(i) ? v.filter((a) => a !== i) : [...v, i];
function FrameLab({ x, set }: any) {
  const valid =
    addressKind(x.src) === "Unicast" &&
    x.src !== "00:00:00:00:00:00" &&
    addressKind(x.dst) !== "Inválido";
  const { pad, payload, fcs, wire, bytes } = frame(x);

  const out = wire.slice();
  if (x.tamper) out[0] ^= 1;
  const damaged = x.tamper;
  return (
    <>
      <div className="fields">
        {["src", "dst"].map((k) => (
          <label key={k}>
            MAC de {k === "src" ? "origem" : "destino"}
            <input
              className="binary"
              maxLength={17}
              value={x[k]}
              onChange={(e) => set({ [k]: e.target.value.toUpperCase() })}
            />
            <small>{addressKind(x[k])}</small>
          </label>
        ))}
        <label>
          EtherType
          <select
            value={x.type}
            onChange={(e) => set({ type: e.target.value })}
          >
            {["IPv4 · 0800", "ARP · 0806", "IPv6 · 86DD"].map((v) => (
              <option key={v} value={v.slice(-4)}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="row">
        <button onClick={() => set({ dst: broadcast })}>Broadcast</button>
        <button onClick={() => set({ dst: "01:00:5E:00:00:01" })}>
          Multicast
        </button>
        <button onClick={() => set({ dst: mac(1) })}>Unicast</button>
      </div>
      <label>
        Dados de teste · {payload.length} bytes em UTF-8
        <input
          maxLength={350}
          value={x.payload}
          onChange={(e) => set({ payload: e.target.value })}
        />
      </label>
      {valid ? (
        <>
          <div className="framebar">
            {[
              ["Destino", 6],
              ["Origem", 6],
              ["Tipo", 2],
              ["Dados", payload.length],
              ["Padding", pad],
              ["FCS", 4],
            ].map(([s, n]) => (
              <div key={s} style={{ flexGrow: +n }}>
                {s}
                <b>{n} B</b>
              </div>
            ))}
          </div>
          <div className="row">
            <label>
              <input
                type="checkbox"
                checked={damaged}
                onChange={(e) => set({ tamper: e.target.checked })}
              />
              Inverter um bit do FCS em trânsito
            </label>
          </div>
          <div className="scope">
            <b>CRC-32 calculado · {hex(fcs, 8)}</b>
            <p style={{ color: damaged ? "#ffae99" : "#85f1d2" }}>
              FCS recebido · {out.map((v) => hex(v)).join(" ")} ·{" "}
              {damaged ? "Falha de integridade" : "Quadro íntegro"}
            </p>
            <details>
              <summary>Bytes recebidos em hexadecimal</summary>
              <code>{[...bytes, ...out].map((v) => hex(v)).join(" ")}</code>
            </details>
          </div>
        </>
      ) : (
        <p role="alert">
          Use seis pares hexadecimais separados por dois-pontos. A origem deve
          ser unicast e diferente de zero.
        </p>
      )}
      <small>
        Ethernet II sem tag. FCS em ordem de transmissão de octetos, menos
        significativo primeiro. O texto representa dados fictícios. Preâmbulo,
        SFD e intervalo entre quadros estão fora da contagem.
      </small>
      <label>
        Tamanho total (bytes)
        <input
          inputMode="numeric"
          maxLength={8}
          value={x.answer}
          onChange={(e) => set({ answer: e.target.value })}
        />
      </label>
    </>
  );
}
function Errors({ x, set }: any) {
  const after = [...x.bits]
    .map((v, i) => (x.flips.includes(i) ? String(1 - Number(v)) : v))
    .join("");
  const a = detection(x.bits),
    b = detection(after);
  return (
    <>
      <p>
        Clique na primeira linha para definir os dados e na segunda para simular
        erros. A numeração começa em 1 à esquerda.
      </p>
      {[x.bits, after].map((bits, k) => (
        <div key={k}>
          <b>{k ? "Recebido" : "Original"}</b>
          <div className="bitrow">
            {[...bits].map((v, j) => (
              <button
                key={j}
                aria-label={(k ? "Inverter bit " : "Definir bit ") + (j + 1)}
                className={
                  k && x.flips.includes(j)
                    ? "flipped"
                    : v === "1"
                      ? "active"
                      : ""
                }
                onClick={() =>
                  set(
                    k
                      ? { flips: toggle(x.flips, j) }
                      : {
                          bits: replaceAt(
                            [...bits],
                            j,
                            String(1 - Number(v)),
                          ).join(""),
                        },
                  )
                }
              >
                <small>{j + 1}</small>
                {v}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Método</th>
              <th>Enviado</th>
              <th>Recalculado</th>
              <th>Resultado</th>
            </tr>
          </thead>
          <tbody>
            {["Paridade par", "Checksum de 8 bits", "CRC-8"].map((m, j) => (
              <tr key={m}>
                <td>{m}</td>
                <td>{hex(a[j], j ? 2 : 1)}</td>
                <td>{hex(b[j], j ? 2 : 1)}</td>
                <td>
                  {a[j] === b[j]
                    ? x.flips.length
                      ? "Erro não detectado"
                      : "Coincide"
                    : "Erro detectado"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <small>
        Valores em hexadecimal · CRC-8 com polinômio 0x07, sem reflexão, início
        e XOR final zero.
      </small>
      <label>
        Qual detector identificou o erro do desafio?
        <select
          value={x.answer}
          onChange={(e) => set({ answer: e.target.value })}
        >
          <option value="">Escolha uma resposta</option>
          <option value="todos">Todos</option>
          <option value="paridade">Somente paridade</option>
          <option value="crc">Somente CRC</option>
        </select>
      </label>
    </>
  );
}
function Box({ cx, cy, label, count = 8, lit = [] }: any) {
  return (
    <g transform={"translate(" + cx + " " + cy + ")"}>
      <rect
        x="-95"
        y="-30"
        width="190"
        height="60"
        rx="12"
        fill="#203b68"
        stroke="#a2ceff"
      />
      <text y="-9">{label}</text>
      {seq(count).map((j) => (
        <rect
          key={j}
          x={(j - (count - 1) / 2) * 21 - 8}
          y={3}
          width={16}
          height={13}
          rx="2"
          stroke={lit.includes(j + 1) ? "#8affd6" : "#749bd1"}
          fill={lit.includes(j + 1) ? "#37c6bf" : "#0c1838"}
        />
      ))}
    </g>
  );
}
function Link({ a, b, active, back = false, tag = "" }: any) {
  const d = "M" + a.join(" ") + " L" + b.join(" ");
  return (
    <g>
      <path
        d={d}
        stroke={active ? (back ? "#fbd079" : "#5de4ff") : "#435f8f"}
        strokeWidth={active ? 4 : 2}
        fill="none"
      />
      {active && (
        <circle r="6" fill={back ? "#ffe09f" : "#94fcff"}>
          <animateMotion
            dur="1.7s"
            repeatCount="indefinite"
            path={d}
            keyPoints={back ? "0;1;1" : "0;0;1"}
            keyTimes="0;0.5;1"
            calcMode="linear"
          />
        </circle>
      )}
      {tag && (
        <text x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2 - 8}>
          {tag}
        </text>
      )}
    </g>
  );
}
function Host({ cx, cy, label, sub, active }: any) {
  return (
    <g transform={"translate(" + cx + " " + cy + ")"}>
      <rect
        x="-60"
        y="-30"
        width="120"
        height="60"
        rx="12"
        fill={active ? "#175282" : "#1b3059"}
        stroke={active ? "#74f3ff" : "#5875a2"}
        strokeWidth="2"
      />
      <text y="-3">{label}</text>
      <text className="subtext" y="19">
        {sub}
      </text>
    </g>
  );
}
function Endpoints({ x, set, count = 4 }: any) {
  return (
    <div className="endpoints">
      {["from", "to"].map((k) => (
        <label key={k}>
          {k === "from" ? "Origem" : "Destino"}
          <select value={x[k]} onChange={(e) => set({ [k]: +e.target.value })}>
            {seq(count + (count === 9 && k === "to" ? 1 : 0)).map((i) => (
              <option key={i} value={i}>
                {station(i)}
                {count === 9 && i < 9 ? " · P" + port(i) : ""}
              </option>
            ))}
          </select>
        </label>
      ))}
      {x.to !== 9 && (
        <button
          aria-label="Inverter sentido"
          onClick={() => set({ from: x.to, to: x.from })}
        >
          <ArrowLeftRight />
        </button>
      )}
    </div>
  );
}
function Switch({ x, set }: any) {
  const { last, log, table } = switching(x.events);
  const point = (i: number) => [94 + 174 * (i % 4), i < 4 ? 42 : 286];
  const outputs = last?.outputs || [];
  return (
    <>
      <Endpoints x={x} set={set} count={9} />
      <div className="row">
        <button
          className="primary"
          disabled={x.from === x.to || log.length >= 40}
          onClick={() => set({ events: [...x.events, [x.from, x.to]] })}
        >
          <Send />
          Enviar quadro
        </button>
        <button onClick={() => set({ events: [] })}>Limpar tabela</button>
        <small>{log.length} / 40 envios</small>
      </div>
      <div className="scope linkmap">
        <div>
          <b>SW1 · VLAN única</b>
          <span>{table.size} MACs aprendidos</span>
        </div>
        <svg
          viewBox="0 0 710 330"
          role="img"
          aria-label="Portas do switch e direção do último quadro"
        >
          {seq(8).map((i) => {
            const incoming = last?.input === i + 1,
              a = point(i),
              b = [280 + 21 * i, 164];
            return (
              <Link
                key={i + "-" + log.length}
                a={incoming ? a : b}
                b={incoming ? b : a}
                active={incoming || outputs.includes(i + 1)}
                back={incoming}
              />
            );
          })}
          <Box cx={354} cy={164} label="SW1" lit={[...outputs, last?.input]} />
          {seq(8).map((i) => (
            <Host
              key={i}
              cx={point(i)[0]}
              cy={point(i)[1]}
              label={i === 0 ? "A + I" : station(i)}
              sub={"Porta " + (i + 1)}
              active={last?.input === i + 1 || outputs.includes(i + 1)}
            />
          ))}
        </svg>
        <small>Amarelo · entrada　 Azul · saídas　 Cinza · sem tráfego</small>
      </div>
      <div aria-live="polite" className="call">
        {last ? (
          <>
            <b>
              {station(last.from)} → {station(last.to)} · {last.result}
            </b>
            <div>
              Entrada P{last.input} ·{" "}
              {outputs.length
                ? "Saída " + outputs.map((v) => "P" + v).join(", ")
                : "Sem saída, destino no mesmo segmento"}
            </div>
          </>
        ) : (
          "Envie o primeiro quadro para iniciar o aprendizado."
        )}
      </div>
      <h3>Tabela MAC</h3>
      {table.size ? (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Host</th>
                <th>MAC de origem</th>
                <th>Porta</th>
              </tr>
            </thead>
            <tbody>
              {Array.from(table).map(([id, p]) => (
                <tr key={id}>
                  <td>{station(id)}</td>
                  <td>
                    <code>{mac(id)}</code>
                  </td>
                  <td>P{p}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>Tabela vazia. A e I usam um hub na porta 1.</p>
      )}
      <details>
        <summary>Histórico de encaminhamento</summary>
        {log.map((v, j) => (
          <p key={j}>
            {j + 1}. {station(v.from)} → {station(v.to)} · {v.result} ·{" "}
            {v.outputs.join(", ") || "Filtrado"}
          </p>
        ))}
      </details>
      <small>
        Modelo sem expiração automática. Limpar a tabela também reinicia o
        histórico da prática.
      </small>
    </>
  );
}

function Vlans({ x, set }: any) {
  const result = vlanTest(x, x.from, x.to),
    pass = x.tested && result === "Entregue";
  const cross = Math.floor(x.from / 2) !== Math.floor(x.to / 2);
  const edit = (patch: any) => set({ ...patch, tested: false });
  const trunk = x.trunks.every(Boolean),
    id = x.access[x.from];
  return (
    <>
      <div className="scope linkmap">
        <div>
          <b>IEEE 802.1Q</b>
          <span>{trunk ? "Trunk ativo" : "Trunk incompleto"}</span>
        </div>
        <svg
          viewBox="0 0 710 282"
          aria-label="Dois switches e quatro portas access"
          role="img"
        >
          <Link
            a={x.from < 2 ? [180, 62] : [530, 62]}
            b={x.from < 2 ? [530, 62] : [180, 62]}
            active={cross && x.tested && trunk && x.allowed.includes(id)}
            tag={trunk ? "802.1Q" : "×"}
          />
          {seq(4).map((j) => {
            const a = [100 + j * 170, 238],
              b = [j < 2 ? 180 : 530, 62],
              send = x.from === j;
            return (
              <g key={j}>
                <Link
                  a={send ? a : b}
                  b={send ? b : a}
                  active={x.tested && (send || (pass && j === x.to))}
                  back={send}
                />
                <Host
                  cx={a[0]}
                  cy={238}
                  label={station(j)}
                  sub={"VLAN " + x.access[j]}
                  active={x.tested && (send || (pass && j === x.to))}
                />
              </g>
            );
          })}
          {[180, 530].map((cx, j) => (
            <Box
              key={j}
              cx={cx}
              cy={62}
              count={3}
              label={"SW" + (j + 1)}
              lit={x.trunks[j] ? [3] : []}
            />
          ))}
        </svg>
        <small>P1 e P2 · access　 P3 · interligação entre switches</small>
      </div>
      <div className="vlans">
        {[0, 1].map((sw) => (
          <div className="call" key={sw}>
            <b>SW{sw + 1}</b>
            {[0, 1].map((n) => {
              const k = sw * 2 + n;
              return (
                <label key={k}>
                  Access {station(k)} · P{n + 1}
                  <select
                    value={x.access[k]}
                    onChange={(e) =>
                      edit({ access: replaceAt(x.access, k, +e.target.value) })
                    }
                  >
                    {seq(7).map((j) => (
                      <option key={j} value={j + 2}>
                        VLAN {j + 2}
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
            <label>
              <input
                type="checkbox"
                checked={x.trunks[sw]}
                onChange={() =>
                  edit({ trunks: replaceAt(x.trunks, sw, !x.trunks[sw]) })
                }
              />
              Trunk SW{sw + 1} · P3
            </label>
          </div>
        ))}
      </div>
      <b>VLANs permitidas no trunk</b>
      <div className="row">
        {seq(7).map((j) => (
          <button
            key={j}
            aria-pressed={x.allowed.includes(j + 2)}
            className={x.allowed.includes(j + 2) ? "active" : ""}
            onClick={() => edit({ allowed: toggle(x.allowed, j + 2) })}
          >
            {j + 2}
          </button>
        ))}
      </div>
      <Endpoints x={x} set={edit} />
      <button
        disabled={x.from === x.to}
        className="primary"
        onClick={() => set({ tested: true })}
      >
        <Send />
        Testar comunicação
      </button>
      {x.tested && (
        <div className="call" role="status">
          {station(x.from)} → {station(x.to)} · {result}
          {pass && cross
            ? " · VID " + id + " aplicado no trunk e removido na saída access."
            : ""}
        </div>
      )}
      <small>
        Sem VLAN nativa, roteamento ou negociação automática. Desmarcar trunk
        desativa o transporte entre switches.
      </small>
    </>
  );
}
function Stp({ x, set }: any) {
  const { priority, cost, down } = x;
  const { elected, dist, roles, blocked, forward } = tree(priority, cost, down);
  const baseline = tree(priority, cost, []);
  const points = [
    [108, 54],
    [592, 54],
    [592, 330],
    [108, 330],
  ];
  return (
    <>
      <div className="scope linkmap">
        <div>
          <b>{elected.length > 1 ? "Rede particionada" : "Árvore estável"}</b>
          <span>Raiz · {elected.map((v) => "S" + (v + 1)).join(", ")}</span>
        </div>
        <svg
          viewBox="0 0 700 390"
          aria-label="Topologia redundante de quatro switches"
        >
          {edges.map(([a, b], i) => {
            const [ax, ay] = points[a],
              [bx, by] = points[b],
              color = down.includes(i)
                ? "#ff8396"
                : blocked.includes(i)
                  ? "#ffca72"
                  : "#5edfff";
            const click = () => set({ down: toggle(down, i) });
            const t = i >= 4 ? 0.36 : 0.5;
            return (
              <g
                key={i}
                role="button"
                aria-label={"Alternar " + edgeName(i)}
                tabIndex={0}
                onClick={click}
                onKeyDown={(e) => {
                  if (e.key === "Enter") click();
                }}
              >
                <line
                  x1={ax}
                  x2={bx}
                  y1={ay}
                  y2={by}
                  stroke={color}
                  strokeWidth={4}
                  strokeDasharray={forward.includes(i) ? "" : "10 7"}
                />
                <line
                  x1={ax}
                  x2={bx}
                  y1={ay}
                  y2={by}
                  stroke="transparent"
                  strokeWidth={24}
                />
                <circle
                  cx={ax + t * (bx - ax)}
                  cy={ay + t * (by - ay)}
                  r="19"
                  fill="#152747"
                  stroke={color}
                />
                <text x={ax + t * (bx - ax)} y={ay + t * (by - ay) + 6}>
                  {down.includes(i) ? "×" : cost[i]}
                </text>
              </g>
            );
          })}
          {points.map(([cx, cy], j) => (
            <Host
              key={j}
              cx={cx}
              cy={cy}
              label={"S" + (j + 1) + (elected.includes(j) ? " · raiz" : "")}
              sub={"Custo " + dist[j]}
              active={elected.includes(j)}
            />
          ))}
        </svg>
        <small>
          Azul · encaminhamento　 Amarelo · alternativa bloqueada　 Vermelho ·
          enlace interrompido
        </small>
      </div>
      <p>
        Clique nas linhas para montar a topologia ou simular falhas. Cada
        círculo mostra o custo do enlace.
      </p>
      <div className="fields">
        {seq(4).map((j) => (
          <label key={j}>
            Prioridade S{j + 1}
            <select
              value={priority[j]}
              onChange={(e) =>
                set({ priority: replaceAt(priority, j, +e.target.value) })
              }
            >
              {seq(16).map((v) => (
                <option key={v} value={v}>
                  {v * 4096}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Enlace</th>
              <th>Custo</th>
              <th>1ª ponta</th>
              <th>2ª ponta</th>
            </tr>
          </thead>
          <tbody>
            {edges.map(([a, b], i) => (
              <tr key={i}>
                <td>
                  <button onClick={() => set({ down: toggle(down, i) })}>
                    {edgeName(i)} {down.includes(i) ? "×" : "✓"}
                  </button>
                </td>
                <td>
                  <select
                    aria-label={"Custo " + edgeName(i)}
                    value={cost[i]}
                    onChange={(e) =>
                      set({ cost: replaceAt(cost, i, +e.target.value) })
                    }
                  >
                    {seq(20).map((j) => (
                      <option key={j}>{j + 1}</option>
                    ))}
                  </select>
                </td>
                {[a, b].map((v, k) => (
                  <td key={k}>
                    S{v + 1} · {roles[i][k]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="call">
        Enlaces ativados em relação à malha completa ·{" "}
        {forward
          .filter((v) => baseline.blocked.includes(v))
          .map(edgeName)
          .join(", ") || "nenhum"}
      </div>
      <small>
        Estado após convergência, sem temporizadores. Custos simétricos. Em
        empate de prioridade, os MACs crescem de S1 a S4. Cada componente elege
        sua própria raiz.
      </small>
    </>
  );
}
function Collisions({ x, set }: any) {
  const switched = x.device === "Switch",
    r = collision(x.offset, x.delay, switched);
  return (
    <>
      <div className="row">
        {["Hub", "Switch"].map((a) => (
          <button
            key={a}
            className={x.device === a ? "active" : ""}
            onClick={() => set({ device: a })}
          >
            {a} · {a === "Hub" ? "half" : "full"}-duplex
          </button>
        ))}
      </div>
      <div className="fields">
        {["delay", "offset"].map((k, j) => (
          <label key={k}>
            {j ? "Início solicitado de B" : "Propagação de A até B"} · {x[k]} µs
            <input
              type="range"
              min={j ? 0 : 2}
              max={j ? 25 : 8}
              value={x[k]}
              onChange={(e) => set({ [k]: +e.target.value })}
            />
          </label>
        ))}
      </div>
      <div className="scope linkmap">
        <div>
          <b>Tempo de transmissão</b>
          <span>µs</span>
        </div>
        <svg
          viewBox="0 0 700 220"
          aria-label="Linha do tempo dos transmissores"
          role="img"
        >
          {seq(11).map((j) => (
            <g key={j}>
              <path d={"M" + (66 + 60 * j) + " 16v169"} stroke="#405782" />
              <text x={66 + 60 * j} y="208">
                {5 * j}
              </text>
            </g>
          ))}
          {[0, r.startB].map((start, j) => (
            <g key={j}>
              <text x="30" y={64 + j * 76}>
                {j ? "B" : "A"}
              </text>
              <rect
                x={66 + start * 12}
                y={36 + j * 76}
                width={
                  12 * (r.collision ? (j ? x.delay - x.offset : r.end) : 20)
                }
                height={42}
                rx="6"
                fill={r.collision ? "#ff8ca5" : j ? "#ae99ff" : "#61ddff"}
              />
            </g>
          ))}
          {!switched && (
            <>
              <line
                x1={66}
                y1={55}
                x2={66 + x.delay * 12}
                y2={131}
                stroke="#ffffff"
                strokeDasharray="4 4"
                strokeWidth={3}
              />
              {r.wait > 0 && (
                <rect
                  x={66 + x.offset * 12}
                  y={112}
                  width={r.wait * 12}
                  height="42"
                  fill="#ffcf764a"
                />
              )}
            </>
          )}
        </svg>
        <small>
          {switched
            ? "Canais independentes em sentidos opostos."
            : "Tracejado · chegada do sinal de A em B. Amarelo · espera. Vermelho · transmissões interrompidas."}
        </small>
      </div>
      <div className="call">
        <b>
          {r.collision
            ? "Colisão detectada"
            : r.wait
              ? "Meio ocupado · B aguarda " + r.wait + " µs"
              : "Transmissão sem colisão"}
        </b>
        <div>
          {r.collision
            ? "A detecta em " +
              r.end +
              " µs e B em " +
              x.delay +
              " µs. Após a primeira colisão, cada estação sorteia 0 ou 1 intervalo de recuo."
            : "Última emissão termina em " + r.end + " µs."}
        </div>
      </div>
      <button
        className="primary"
        onClick={() =>
          set({
            trials: [...x.trials, [+switched, x.delay, x.offset]].slice(-12),
          })
        }
      >
        <Play />
        Registrar ensaio
      </button>
      <h3>Últimos ensaios · {x.trials.length} / 12</h3>
      {x.trials
        .slice()
        .reverse()
        .map(([m, d, o], j) => {
          const a = collision(o, d, !!m);
          return (
            <p key={j}>
              {m ? "Switch" : "Hub"} · propagação {d} µs · B em {o} µs ·{" "}
              {a.collision
                ? "colisão"
                : a.wait
                  ? "espera " + a.wait + " µs"
                  : "sem espera"}
            </p>
          );
        })}
      <small>
        Modelo temporal idealizado com duração de 20 µs por quadro, sem jam,
        intervalo entre quadros ou retransmissões. B detecta o sinal na chegada
        antes de iniciar uma emissão no mesmo instante.
      </small>
    </>
  );
}
const panels = [FrameLab, Errors, Switch, Vlans, Stp, Collisions];
export function LinkBench({ i, x, set, p }: any) {
  const lab = enlace[i - 12],
    Panel = panels[i - 12];
  return (
    <div className="physical ethernet">
      <div className="labhead">
        <span className="tag">Bancada Ethernet</span>
        <button onClick={() => set(lab.initial)}>
          <RotateCcw />
          Restaurar parâmetros
        </button>
      </div>
      <Panel x={x} set={set} />
      <div className="call">
        <b>Objetivo da prática</b>
        <div>{lab.task(p.target)}</div>
      </div>
    </div>
  );
}
