import { useEffect, useRef, useState } from "react";
import {
  Wifi,
  BrickWall,
  ScanLine,
  Eraser,
  RotateCcw,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import { wifi } from "./wifi";
import {
  bands,
  channels,
  contention,
  allocation,
  defaultWalls,
  divider,
  ids,
  materials,
  penalties,
  overlaps,
  plans,
  scenarios,
  meets,
  route,
  coverage,
  sample,
  received,
  targetCoverage,
} from "../server/radio";
import "./wifi.css";
const change = (a: any[], i: number, v: any) =>
  a.map((x, j) => (i === j ? v : x));
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
const colors = [
  "#68ecff",
  "#f9bd60",
  "#c799ff",
  "#77f5af",
  "#f78da9",
  "#bdd6ff",
  "#ff9271",
  "#c5f683",
];
function Range({ name, v, min, max, unit = "", edit }: any) {
  return (
    <label>
      {name} ·{" "}
      <b>
        {v} {unit}
      </b>
      <input
        aria-label={name}
        type="range"
        min={min}
        max={max}
        value={v}
        onChange={(e) => edit(+e.target.value)}
      />
    </label>
  );
}
function Stats({ items }: any) {
  return (
    <div className="metrics">
      {Object.entries(items).map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <b>{String(v)}</b>
        </div>
      ))}
    </div>
  );
}
function Options({ values, value, edit }: any) {
  return (
    <div className="row">
      {values.map((s, i) => (
        <button
          key={s}
          aria-pressed={value === i}
          className={value === i ? "active" : ""}
          onClick={() => edit(i)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
const stops = [
  [-90, 34, 35, 83],
  [-75, 41, 74, 156],
  [-65, 30, 145, 202],
  [-60, 23, 191, 175],
  [-51, 133, 211, 105],
  [-40, 255, 214, 80],
  [-20, 255, 151, 57],
];
function drawHeat(
  canvas: HTMLCanvasElement,
  aps: number[][],
  walls: number[][],
) {
  const ctx = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  const img = ctx.createImageData(w, h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const value = clamp(
        sample(aps, walls, ((i + 0.5) * 32) / w, ((j + 0.5) * 20) / h),
        -90,
        -20,
      );
      let k = 1;
      while (k < stops.length - 1 && stops[k][0] < value) k++;
      const a = stops[k - 1],
        b = stops[k],
        ratio = (value - a[0]) / (b[0] - a[0]),
        offset = (j * w + i) * 4;
      for (let c = 0; c < 3; c++)
        img.data[offset + c] = a[c + 1] + ratio * (b[c + 1] - a[c + 1]);
      img.data[offset + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
}
function Floor({ x, set, p }: any) {
  const { walls, aps, probe } = x;
  const [selected, select] = useState(0),
    [tool, mode] = useState(0),
    [material, choose] = useState(1),
    [first, mark] = useState<number[] | null>(null);
  const ref = useRef<HTMLCanvasElement>(null),
    drag = useRef<number | null>(null);
  const index = Math.min(selected, aps.length - 1),
    ap = aps[index],
    percent = coverage(aps, walls);
  const signals = aps.map((a) => received(a, probe[0], probe[1], walls)),
    peak = Math.max(...signals);
  useEffect(() => {
    drawHeat(ref.current, aps, walls);
  }, [aps, walls]);
  function edit(k: number, v: number) {
    set({ aps: change(aps, index, change(ap, k, v)) });
  }
  function coords(e) {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      clamp(Math.round(((e.clientX - r.left) * 32) / r.width), 0, 32),
      clamp(Math.round(((e.clientY - r.top) * 20) / r.height), 0, 20),
    ];
  }
  function move(i: number, [a, b]: number[]) {
    const [, , power, band] = aps[i];
    set({
      aps: change(aps, i, [clamp(a, 1, 31), clamp(b, 1, 19), power, band]),
    });
  }
  function start(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = coords(e),
      [a, b] = pos;
    if (tool === 1) {
      if (!first) mark(pos);
      else {
        if (walls.length < 24 && (first[0] !== a || first[1] !== b))
          set({ walls: [...walls, [...first, a, b, material]] });
        mark(null);
      }
    } else if (tool === 2) set({ probe: pos });
    else if (tool === 3) {
      let nearest = -1,
        dist = 1;
      walls.forEach(([u, v, w, z], k) => {
        const dx = w - u,
          dy = z - v,
          h = clamp(((a - u) * dx + (b - v) * dy) / (dx * dx + dy * dy), 0, 1),
          d = Math.hypot(a - u - dx * h, b - v - dy * h);
        if (d < dist) {
          dist = d;
          nearest = k;
        }
      });
      if (nearest >= 0) set({ walls: walls.filter((_, j) => j !== nearest) });
    } else {
      const hit = aps.findIndex(([u, v]) => Math.hypot(a - u, b - v) < 1.4);
      const id = hit < 0 ? index : hit;
      select(id);
      drag.current = id;
      move(id, pos);
    }
  }
  return (
    <>
      <div className="row">
        {["Mover AP", "Parede", "Sonda", "Apagar"].map((s, i) => {
          const Icon = [Wifi, BrickWall, ScanLine, Eraser][i];
          return (
            <button
              key={s}
              className={tool === i ? "active" : ""}
              onClick={() => {
                mode(i);
                mark(null);
              }}
            >
              <Icon />
              {s}
            </button>
          );
        })}
      </div>
      <div className="rf-layout">
        <div>
          <div className="rf-map">
            <canvas ref={ref} width={192} height={120} />
            <svg
              viewBox="0 0 800 500"
              aria-label="Planta de 32 por 20 metros"
              onPointerDown={start}
              onPointerMove={(e) => {
                if (drag.current !== null && e.buttons)
                  move(drag.current, coords(e));
              }}
              onLostPointerCapture={() => (drag.current = null)}
              onPointerUp={() => (drag.current = null)}
            >
              <defs>
                <pattern
                  id="rfGrid"
                  width="25"
                  height="25"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M25 0H0V25"
                    fill="none"
                    stroke="#fff"
                    opacity=".23"
                  />
                </pattern>
              </defs>
              <rect width="800" height="500" fill="url(#rfGrid)" />
              {walls.map(([a, b, c, d, m], k) => (
                <g key={k}>
                  {[0, 1].map((j) => (
                    <line
                      key={j}
                      x1={25 * a}
                      y1={25 * b}
                      x2={25 * c}
                      y2={25 * d}
                      stroke={j ? "#f6f8ff" : "#1d3054"}
                      strokeWidth={2 + 3 * m + (j ? 0 : 4)}
                      strokeLinecap="round"
                    />
                  ))}
                </g>
              ))}
              {first && (
                <circle
                  cx={first[0] * 25}
                  cy={first[1] * 25}
                  r="9"
                  fill="#fff"
                  stroke="#172c53"
                  strokeWidth={3}
                />
              )}
              {aps.map(([a, b], i) => (
                <g
                  key={i}
                  transform={"translate(" + 25 * a + " " + 25 * b + ")"}
                >
                  <circle
                    r={29}
                    fill="#14285733"
                    stroke="#fff"
                    strokeDasharray="4 4"
                  />
                  <circle
                    r="21"
                    stroke="white"
                    strokeWidth="3"
                    fill={i === index ? "#234bd7" : "#12274f"}
                  />
                  <Wifi x="-13" y="-13" width="26" height="26" color="white" />
                  <rect
                    x="-34"
                    y={b > 17 ? -65 : 31}
                    width="68"
                    height="28"
                    rx="8"
                    fill="#12274f"
                  />
                  <text textAnchor="middle" y={b > 17 ? -45 : 51}>
                    AP {i + 1}
                  </text>
                </g>
              ))}
              <g
                transform={
                  "translate(" + probe[0] * 25 + " " + probe[1] * 25 + ")"
                }
              >
                <circle r="11" fill="none" stroke="#fff" strokeWidth="4" />
                <path d="M-17 0H17 M0-17V17" stroke="#132954" strokeWidth="3" />
              </g>
              <path
                d="M22 458v8h100v-8"
                stroke="#fff"
                strokeWidth="4"
                fill="none"
              />
              <text x="72" y="448" textAnchor="middle">
                4 m
              </text>
            </svg>
          </div>
          <div className="rf-legend" />
          <div className="rf-labels">
            <span>−90</span>
            {[75, 60, 50, 40].map((v) => (
              <span
                key={v}
                style={{
                  position: "absolute",
                  left: ((90 - v) / 70) * 100 + "%",
                  transform: "translateX(-50%)",
                }}
              >
                −{v}
              </span>
            ))}
            <span>−20 dBm</span>
          </div>
          <p>
            {
              [
                "Arraste o AP ou toque na planta para reposicioná-lo. Cada quadrícula mede 1 m de lado.",
                walls.length === 24
                  ? "Limite de 24 paredes atingido."
                  : first
                    ? "Escolha o ponto final ou toque no início para cancelar."
                    : "Toque em dois pontos para traçar uma parede.",
                "Toque no mapa para medir o sinal da melhor rede.",
                "Toque sobre a parede que deseja remover.",
              ][tool]
            }
          </p>
        </div>
        <div className="rf-panel">
          {tool === 1 || tool === 3 ? (
            <>
              <h3>Paredes · {walls.length}/24</h3>
              <label>
                Material
                <select
                  value={material}
                  onChange={(e) => choose(+e.target.value)}
                >
                  {materials.map((s, j) => (
                    <option key={s} value={j}>
                      {s} · {penalties[j]} dB
                    </option>
                  ))}
                </select>
              </label>
              <button
                disabled={!walls.length}
                onClick={() => {
                  mark(null);
                  set({ walls: walls.slice(0, -1) });
                }}
              >
                Remover última
              </button>
            </>
          ) : tool === 2 ? (
            <>
              <b>
                Sonda · {probe[0]} m, {probe[1]} m
              </b>
              {[0, 1].map((j) => (
                <Range
                  key={j}
                  name={j ? "Sonda Y" : "Sonda X"}
                  v={probe[j]}
                  min={0}
                  max={j ? 20 : 32}
                  unit="m"
                  edit={(v) => set({ probe: change(probe, j, v) })}
                />
              ))}
              {signals.map((s, j) => (
                <small key={j}>
                  AP {j + 1} · {fmt(s)} dBm
                </small>
              ))}
            </>
          ) : (
            <>
              <div className="row">
                <select
                  aria-label="AP selecionado"
                  value={index}
                  onChange={(e) => select(+e.target.value)}
                >
                  {aps.map((_, j) => (
                    <option key={j} value={j}>
                      AP {j + 1}
                    </option>
                  ))}
                </select>
                <button
                  aria-label="Adicionar AP"
                  disabled={aps.length >= 4}
                  onClick={() => {
                    select(aps.length);
                    const [a, b] = [
                      [24, 10],
                      [8, 15],
                      [26, 5],
                      [6, 4],
                    ].find(([x, y]) =>
                      aps.every(([u, v]) => x !== u || y !== v),
                    )!;
                    set({ aps: [...aps, [a, b, 15, 1]] });
                  }}
                >
                  <Plus />
                </button>
                <button
                  aria-label="Remover AP"
                  disabled={aps.length === 1}
                  onClick={() => {
                    select(0);
                    set({ aps: aps.filter((_, j) => j !== index) });
                  }}
                >
                  <Trash2 />
                </button>
              </div>
              <label>
                Banda
                <select
                  value={ap[3]}
                  onChange={(e) => edit(3, +e.target.value)}
                >
                  {bands.map((b, i) => (
                    <option key={b} value={i}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>
              {["Potência", "Posição X", "Posição Y"].map((s, j) => {
                const k = [2, 0, 1][j];
                return (
                  <Range
                    key={k}
                    name={s}
                    v={ap[k]}
                    min={j ? 1 : 5}
                    max={[30, 31, 19][j]}
                    unit={j ? "m" : "dBm"}
                    edit={(v) => edit(k, v)}
                  />
                );
              })}
            </>
          )}
        </div>
      </div>
      <div className="row">
        <b>Planta</b>
        {["Duas salas", "Escritório", "Sem paredes"].map((s, i) => (
          <button
            key={s}
            onClick={() => {
              mark(null);
              set({ walls: [[divider], defaultWalls, []][i] });
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <Stats
        items={{
          "Área ≥ −60 dBm": fmt(percent) + "%",
          Meta: targetCoverage(p.target) + "%",
          ["Sonda · AP " + (signals.indexOf(peak) + 1)]: fmt(peak) + " dBm",
          "SNR estimada": fmt(peak + 95) + " dB",
        }}
      />
      <details>
        <summary>Como o mapa é calculado</summary>Modelo logarítmico com
        distância mínima de 1 m. Perda em dB = 20 log₁₀(4πf / 0,3) + 30 log₁₀(d)
        + perdas por parede. Frequência em GHz, distância em metros e ruído fixo
        de −95 dBm. Cada parede cruzada desconta 3, 6 ou 12 dB. A cobertura
        considera o melhor AP no centro de cada um dos 640 quadrados de 1 m². A
        imagem usa uma malha mais fina. Não inclui multipercurso, ocupação,
        interferência ou diferenças entre antenas.
      </details>
    </>
  );
}
function Spectrum({ x, set }: any) {
  const { band, nets } = x,
    blocks = nets.map(
      ([idx, w]) => channels(band, w)[idx] || channels(band, w)[0],
    );
  const values = overlaps(band, nets);
  const low = [2395, 5160, 5940][band],
    span = [85, 180, 260][band];
  const px = (v: number) => 45 + ((v - low) * 700) / span;
  function edit(j, k, v) {
    const n = change(nets[j], k, v);
    if (k === 1) n[0] = 0;
    set({ nets: change(nets, j, n) });
  }
  return (
    <>
      <Options
        values={bands}
        value={band}
        edit={(b) =>
          set({ band: b, nets: nets.map(([idx, w, p]) => [0, b ? w : 20, p]) })
        }
      />
      <div className="scope">
        <div>
          <b>Ocupação espectral</b>
          <span>Potência configurada · dBm</span>
        </div>
        <svg viewBox="0 0 800 265">
          {ids(6).map((j) => (
            <g key={j}>
              <path d={"M" + (45 + 140 * j) + " 14v210"} stroke="#809dd352" />
              <text x={45 + 140 * j} y="249" textAnchor="middle">
                {low + (span * j) / 5}
              </text>
            </g>
          ))}
          {[0, 10, 20, 30].map((v) => (
            <g key={v}>
              <path d={"M45 " + (224 - v * 6) + "h700"} stroke="#809dd345" />
              <text x="12" y={229 - v * 6}>
                {v}
              </text>
            </g>
          ))}
          {nets.map(([, w, p], j) => {
            const a = px(blocks[j].mhz - w / 2),
              width = (700 * w) / span;
            return (
              <rect
                key={j}
                x={a}
                width={width}
                y={224 - 6 * p}
                height={6 * p}
                stroke={colors[j]}
                strokeWidth="3"
                rx={5}
                fill={colors[j]}
                fillOpacity=".27"
              />
            );
          })}
        </svg>
        <div>
          {blocks.map((b, j) => (
            <span style={{ color: colors[j] }} key={j}>
              Rede {j + 1} · {b.mhz} MHz
            </span>
          ))}
        </div>
      </div>
      <div className="rf-nets">
        {nets.map(([idx, w, p], j) => (
          <div className="rf-panel" key={j}>
            <b>Rede {j + 1}</b>
            <label>
              Canal central
              <select value={idx} onChange={(e) => edit(j, 0, +e.target.value)}>
                {channels(band, w).map((c, k) => (
                  <option key={k} value={k}>
                    {c.ch} · {c.mhz} MHz
                  </option>
                ))}
              </select>
            </label>
            <label>
              Largura
              <select value={w} onChange={(e) => edit(j, 1, +e.target.value)}>
                {(band ? [20, 40, 80] : [20, 40]).map((v) => (
                  <option key={v} value={v}>
                    {v} MHz
                  </option>
                ))}
              </select>
            </label>
            <Range
              name={"Potência " + (j + 1)}
              min={5}
              max={30}
              v={p}
              unit="dBm"
              edit={(v) => edit(j, 2, v)}
            />
          </div>
        ))}
      </div>
      <Stats
        items={{
          "Redes 1 e 2": values[0] + " MHz",
          "Redes 1 e 3": values[1] + " MHz",
          "Redes 2 e 3": values[2] + " MHz",
        }}
      />
      <small>
        Sobreposição nominal de blocos retangulares. Subconjunto ilustrativo de
        frequências, sem máscara espectral, DFS ou restrições regulatórias
        locais. Alterar a banda ou largura reposiciona os canais.
      </small>
    </>
  );
}
function Medium({ x, set }: any) {
  const { a, b, hidden, rts, runs } = x,
    sim = contention(a, b, hidden, rts),
    length = sim.rows[0].length,
    step = Math.min(length, x.step);
  const update = (patch) => set({ ...patch, step: 0 });
  return (
    <>
      <div className="fields">
        {["a", "b"].map((k) => (
          <Range
            key={k}
            name={"Backoff " + k.toUpperCase()}
            min={0}
            max={12}
            v={x[k]}
            edit={(v) => update({ [k]: v })}
          />
        ))}
      </div>
      <div className="row">
        {["hidden", "rts"].map((k, i) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={x[k]}
              onChange={(e) => update({ [k]: e.target.checked })}
            />
            {i ? "RTS/CTS" : "Terminais ocultos"}
          </label>
        ))}
      </div>
      <div className="scope">
        <div>
          <b>Disputa pelo AP</b>
          <span>
            Intervalo {step} / {length}
          </span>
        </div>
        {sim.rows.map((row, i) => (
          <div className="rf-time" key={i}>
            <b>{i ? "B" : "A"}</b>
            <div>
              {row.map((v, k) => (
                <span
                  key={k}
                  title={v}
                  style={{
                    background:
                      {
                        DIFS: "#abadde",
                        BO: "#ffd480",
                        DATA: "#64ddf7",
                        ACK: "#7de4aa",
                        Colisão: "#ff899a",
                        Pausa: "#be9fff",
                        Espera: "#59688d",
                      }[v] || "#ffb380",
                    opacity: k < step ? 1 : 0.2,
                  }}
                />
              ))}
            </div>
            <b>{step ? row[step - 1] : "Início"}</b>
          </div>
        ))}
        <small>
          Amarelo · contagem　 Lilás · pausa　 Azul · dados　 Rosa · colisão　
          Verde · ACK
        </small>
      </div>
      <Range
        name="Intervalo"
        min={0}
        max={length}
        v={step}
        edit={(v) => set({ step: v })}
      />
      <div className="row">
        <button onClick={() => set({ step: 0 })}>Rebobinar</button>
        <button
          disabled={step >= length}
          onClick={() => set({ step: step + 1 })}
        >
          Avançar
          <ChevronRight />
        </button>
        <button
          className="primary"
          onClick={() =>
            set({
              step: length,
              runs: [...runs, [a, b, hidden, rts]].slice(-10),
            })
          }
        >
          Registrar ensaio
        </button>
      </div>
      <Stats
        items={{
          "Backoff A":
            a - sim.rows[0].slice(0, step).filter((v) => v === "BO").length,
          "Backoff B":
            b - sim.rows[1].slice(0, step).filter((v) => v === "BO").length,
          Resultado:
            step !== length ? "Em curso" : sim.hit ? "Colisão" : "2 entregas",
        }}
      />
      <small>
        Tempos didáticos. Cada dado ocupa quatro intervalos. A bancada agrupa
        SIFS nos controles, omite retransmissões e dá precedência ao CTS ou ACK
        em caso de chegada simultânea com o fim da contagem. A pausa inclui a
        reserva virtual do meio.
      </small>
      <h3>Histórico dos últimos 10 ensaios</h3>
      {!runs.length && <small>Registre um ensaio para comparar.</small>}
      {[...runs].reverse().map(([u, v, h, r], i) => (
        <p key={i}>
          A {u} · B {v} · {h ? "Ocultos" : "Visíveis"} · {r ? "Com" : "Sem"}{" "}
          RTS/CTS · {contention(u, v, h, r).hit ? "Colisão" : "Sucesso"}
        </p>
      ))}
    </>
  );
}
function Resources({ x, set }: any) {
  const { clients, units, streams } = x,
    rounds = allocation(clients, units, streams),
    capacity = units * streams;
  return (
    <>
      <div className="fields">
        {["clients", "units", "streams"].map((k, j) => (
          <Range
            key={k}
            name={["Clientes", "RUs", "Fluxos por RU"][j]}
            min={j ? 1 : 2}
            max={j ? 4 : 8}
            v={x[k]}
            edit={(v) => set({ [k]: v })}
          />
        ))}
      </div>
      <div className="scope">
        <div>
          <b>
            {units === 1 ? "Canal inteiro" : "OFDMA"} ·{" "}
            {streams === 1 ? "um fluxo" : "MU-MIMO"}
          </b>
          <span>Frequência →</span>
        </div>
        {rounds.map((round, i) => (
          <div key={i} className="rf-round">
            <small>Rodada {i + 1}</small>
            {round.map((r, j) => (
              <div className="rf-stream" key={j}>
                <small>Fluxo {j + 1}</small>
                {r.map((n, k) => (
                  <b
                    key={k}
                    style={{
                      background: n ? colors[n - 1] : "#374a6a",
                      color: n ? "#142547" : "#b6c9de",
                    }}
                  >
                    {n ? "C" + n : "—"}
                  </b>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      <Stats
        items={{
          Rodadas: rounds.length,
          "Clientes por rodada": capacity,
          Ocupação: fmt((100 * clients) / (capacity * rounds.length)) + "%",
        }}
      />
      <label>
        Posições ociosas na última rodada
        <input
          aria-label="Posições ociosas"
          value={x.answer}
          inputMode="numeric"
          maxLength={3}
          onChange={(e) => set({ answer: e.target.value.replace(/\D/g, "") })}
        />
      </label>
      <small>
        Modelo lógico de alocação. Cada cliente solicita uma posição. As colunas
        representam RUs de mesmo tamanho. A simulação não estima taxa física nem
        impõe as combinações de RUs e antenas de um equipamento específico.
      </small>
    </>
  );
}
function Access({ x, p, set }: any) {
  const [title, d, u, l, available] = scenarios[p.target - 2];
  return (
    <>
      <h2>{title}</h2>
      <Stats
        items={{
          "Download mínimo": d + " Mbit/s",
          "Upload mínimo": u + " Mbit/s",
          "Latência máxima": l + " ms",
        }}
      />
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Comparar",
                "Serviço",
                "↓ Mbit/s",
                "↑ Mbit/s",
                "ms",
                "Custo",
                "Disponível",
              ].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {plans.map(([s, a, b, c, cost], j) => (
              <tr key={j}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={"Comparar " + s}
                    checked={x.compare.includes(j)}
                    onChange={() =>
                      set({
                        compare: x.compare.includes(j)
                          ? x.compare.filter((v) => v !== j)
                          : [...x.compare, j],
                      })
                    }
                  />
                </td>
                <td>{s}</td>
                <td>{a}</td>
                <td>{b}</td>
                <td>{c}</td>
                <td>{cost}</td>
                <td>
                  {(available as readonly number[]).includes(j) ? "Sim" : "Não"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {x.compare.map((i) => (
        <div key={i} className="call">
          <b>
            {plans[i][0]} ·{" "}
            {meets(p.target, i) ? "Atende" : "Fora dos requisitos"}
          </b>
          {["Download", "Upload", "Latência"].map((m, j) => (
            <div className="rf-bars" key={m}>
              <small>{m}</small>
              <progress
                max={j === 0 ? 2000 : j === 1 ? 2000 : 620}
                value={plans[i][j + 1]}
              />
              <b>{plans[i][j + 1]}</b>
            </div>
          ))}
        </div>
      ))}
      <label>
        Serviço escolhido
        <select value={x.plan} onChange={(e) => set({ plan: +e.target.value })}>
          {plans.map(([s], i) => (
            <option key={i} value={i}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <small>
        Ofertas fictícias com custo relativo. As taxas e latências representam
        hipóteses do cenário e não limites das tecnologias ou medições
        comerciais.
      </small>
    </>
  );
}
function Roaming({ x, set }: any) {
  const { positions, threshold, margin, power } = x,
    h = route(positions, threshold, margin, power),
    last = h.at(-1),
    pos = last.pos;
  const move = (n) => {
    if (n !== pos && positions.length < 121)
      set({ positions: [...positions, n] });
  };
  const path = route(ids(61), threshold, margin, power);
  const y = (v) => clamp(62 + (-v - 24) * 2.9, 65, 254);
  return (
    <>
      <div className="fields">
        {["power", "threshold", "margin"].map((k, j) => (
          <Range
            key={k}
            name={["Potência dos APs", "Limiar de troca", "Margem"][j]}
            min={[5, -85, 1][j]}
            max={[30, -50, 12][j]}
            unit={j === 2 ? "dB" : "dBm"}
            v={x[k]}
            edit={(v) => set({ [k]: v, positions: [0] })}
          />
        ))}
      </div>
      <div className="scope">
        <div>
          <b>ESS · RedesLAB</b>
          <span>Associado ao AP {last.current + 1}</span>
        </div>
        <svg viewBox="0 0 700 296">
          <path
            d="M50 32H650"
            stroke="#7189b0"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {[0, 1].map((j) => (
            <g key={j}>
              <circle cx={100 + 500 * j} cy="32" r="19" fill={colors[j]} />
              <text
                style={{ fill: "#122644" }}
                x={100 + 500 * j}
                y="38"
                textAnchor="middle"
              >
                {j + 1}
              </text>
              <polyline
                points={path
                  .map((s) => 50 + 10 * s.pos + "," + y(s.signals[j]))
                  .join(" ")}
                fill="none"
                stroke={colors[j]}
                strokeWidth="4"
              />
              <circle
                cx={50 + pos * 10}
                cy={y(last.signals[j])}
                r="7"
                fill={colors[j]}
                stroke="#fff"
              />
            </g>
          ))}
          <path
            d={"M50 " + y(threshold) + "h600"}
            stroke="#e4cfff"
            strokeDasharray="5 5"
          />
          <text x="6" y={y(threshold) + 4}>
            {threshold}
          </text>
          <path
            d={"M" + (50 + pos * 10) + " 45V254"}
            stroke="#fff"
            opacity=".65"
          />
          <rect
            x={40 + 10 * pos}
            y="18"
            width="20"
            height="28"
            rx={5}
            stroke="#fff"
            strokeWidth={3}
            fill="#2a3884"
          />
          {ids(7).map((i) => (
            <text x={50 + 100 * i} y="282" textAnchor="middle" key={i}>
              {10 * i} m
            </text>
          ))}
        </svg>
        <small>Azul · AP 1　 Amarelo · AP 2　 Tracejado · limiar em dBm</small>
      </div>
      <Stats
        items={{
          "AP 1 · BSSID …01": fmt(last.signals[0]) + " dBm",
          "AP 2 · BSSID …02": fmt(last.signals[1]) + " dBm",
          Trocas: h.filter((s) => s.changed).length,
        }}
      />
      <Range
        name="Posição da estação"
        v={pos}
        min={0}
        max={60}
        unit="m"
        edit={move}
      />
      <div className="row">
        <button onClick={() => set({ positions: [0] })}>
          Reiniciar percurso
        </button>
        <button
          disabled={!pos || positions.length >= 121}
          onClick={() => move(Math.max(0, pos - 5))}
        >
          <ChevronLeft />
          Voltar 5 m
        </button>
        <button
          className="primary"
          disabled={pos === 60 || positions.length >= 121}
          onClick={() => move(Math.min(60, pos + 5))}
        >
          Avançar 5 m<ArrowRight />
        </button>
      </div>
      <p>
        {h
          .filter((s) => s.changed)
          .map((s) => s.pos + " m → AP " + (s.current + 1))
          .join(" · ") || "Nenhuma troca até agora."}
      </p>
      <small>
        APs em 5 e 55 m, na banda de 5 GHz. A política é didática e depende das
        amostras coletadas. Ajustar potência, limiar ou margem reinicia o
        percurso. Limite de 121 amostras.
      </small>
    </>
  );
}
const panels = [Floor, Spectrum, Medium, Resources, Access, Roaming];
export function WifiBench({ i, x, set, p }: any) {
  const lab = wifi[i - 18],
    Panel = panels[i - 18];
  const [reset, restart] = useState(0);
  return (
    <div className="physical wireless">
      <div className="labhead">
        <span className="tag">Bancada sem fio</span>
        <button
          onClick={() => {
            set(lab.initial);
            restart(reset + 1);
          }}
        >
          <RotateCcw />
          Restaurar parâmetros
        </button>
      </div>
      <Panel key={reset} x={x} set={set} p={p} />
      <div className="call">
        <b>Objetivo da prática</b>
        <div>{lab.task(p.target)}</div>
      </div>
    </div>
  );
}
