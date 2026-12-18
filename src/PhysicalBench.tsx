import { useState } from "react";
import {
  codings,
  modulations,
  muxes,
  encode,
  media,
  cases,
  checks,
} from "../server/model";
import { physical } from "./physical";
import "./physical.css";
const colors = [
  "#5de5ff",
  "#bc9cff",
  "#ffcc72",
  "#75edb6",
  "#fd92c4",
  "#97acff",
  "#f99579",
  "#d3f58d",
];
const tau = 2 * Math.PI;
const f = (n: number) =>
  n.toLocaleString("pt-BR", { maximumFractionDigits: 3 });
function curve(fn: (t: number) => number, n = 900) {
  return Array.from({ length: n + 1 }, (_, i) => [i / n, fn(i / n)]);
}
function Scope({
  lines,
  name,
  end,
  labels = [],
  selected = -1,
  ticks = 10,
}: any) {
  const columns = labels.length || ticks;
  return (
    <div className="scope">
      <div>
        <strong>{name}</strong>
        <span>{end}</span>
      </div>
      <svg viewBox="0 0 720 200" role="img" aria-label={name}>
        {Array.from({ length: columns + 1 }, (_, i) => (
          <path
            key={i}
            d={"M" + (i * 720) / columns + " 0v200"}
            stroke="#acccff30"
          />
        ))}
        {[20, 60, 100, 140, 180].map((y) => (
          <path
            key={y}
            d={"M0 " + y + "h720"}
            stroke={y === 100 ? "#bddbff80" : "#acccff30"}
          />
        ))}
        {selected >= 0 && (
          <rect
            width={720 / columns}
            height={200}
            x={(selected * 720) / columns}
            fill="#a2edff22"
          />
        )}
        {lines.map((values, i) => (
          <polyline
            key={i}
            fill="none"
            stroke={colors[i]}
            strokeWidth="2.6"
            strokeLinejoin="round"
            points={values
              .map(([t, v]) => 720 * t + "," + (100 - 78 * v))
              .join(" ")}
          />
        ))}
      </svg>
      {labels.length > 0 && (
        <div>
          {labels.map((v, j) => (
            <span
              key={j}
              style={{
                flex: 1,
                textAlign: "center",
                color: j === selected ? colors[0] : "white",
              }}
            >
              {v}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
function Metrics({ items }: any) {
  return (
    <div className="metrics">
      {Object.entries(items).map(([key, value]) => (
        <div key={key}>
          <small>{key}</small>
          <b>{String(value)}</b>
        </div>
      ))}
    </div>
  );
}
function Modem({ x, set }: any) {
  const { mode, bits, baud } = x;
  const width = mode === "QPSK" ? 2 : mode === "16-QAM" ? 4 : 1;
  const chunks = bits.match(new RegExp(".{1," + width + "}", "g")) || [];
  const active = Math.min(x.symbol, Math.max(0, chunks.length - 1));
  function point(word: string) {
    if (mode === "ASK") return [word === "1" ? 1 : 0.3, 0];
    if (mode === "BPSK") return [word === "1" ? -1 : 1, 0];
    if (mode === "QPSK")
      return [...word].map((b) => (b === "0" ? Math.SQRT1_2 : -Math.SQRT1_2));
    const axis = (b: string) =>
      ({ "00": -3, "01": -1, "11": 1, "10": 3 })[b] / 3;
    return [axis(word.slice(0, 2)), axis(word.slice(2))];
  }
  const points = Array.from({ length: 2 ** width }, (_, i) =>
    i.toString(2).padStart(width, "0"),
  );
  const words = chunks.map((c) => c.padEnd(width, "0"));
  const wave = words.flatMap((word, i) =>
    curve((t) => {
      if (mode === "FSK") return Math.cos(tau * (word === "0" ? 2 : 4) * t);
      const [a, b] = point(word);
      return (
        (a * Math.cos(2 * tau * t) - b * Math.sin(2 * tau * t)) /
        (width === 4 ? Math.SQRT2 : 1)
      );
    }, 100).map(([t, y]) => [(i + t) / words.length, y]),
  );
  return (
    <>
      <div className="symbols">
        {words.map((s, i) => (
          <button
            className={active === i ? "active" : ""}
            onClick={() => set({ symbol: i })}
            key={i}
          >
            {s}
          </button>
        ))}
      </div>
      {bits.length % width !== 0 && (
        <small>
          O último símbolo foi completado com zeros à direita para visualização.
        </small>
      )}
      <div className="dual">
        <div>
          <Scope
            lines={[wave]}
            name="Portadora modulada"
            end={f(words.length / baud) + " ms"}
            labels={words.length <= 8 ? words : []}
            ticks={words.length || 1}
            selected={words.length ? active : -1}
          />
          <small>
            Selecione um símbolo para destacá-lo. Portadora ilustrativa
            proporcional à taxa de símbolos.
          </small>
        </div>
        {mode === "FSK" ? (
          <div className="scope">
            <b>Tons da FSK</b>
            {[2, 4].map((v, j) => (
              <p
                key={v}
                style={{
                  color: colors[j],
                  opacity: words[active] === String(j) ? 1 : 0.5,
                }}
              >
                Bit {j} · {v * baud} kHz
              </p>
            ))}
            <small>
              A frequência varia a cada símbolo. Os tons são exibidos
              separadamente.
            </small>
          </div>
        ) : (
          <svg
            className="iq"
            viewBox="0 0 232 232"
            aria-label="Constelação I e Q"
          >
            <path d="M8 116h216M116 8v216" stroke="#a4bdfc77" />
            <text x="220" y="109">
              I
            </text>
            <text x="120" y="15">
              Q
            </text>
            {points.map((s) => {
              const [a, b] = point(s),
                on = s === words[active];
              return (
                <g
                  key={s}
                  transform={
                    "translate(" + (116 + 84 * a) + " " + (116 - 84 * b) + ")"
                  }
                >
                  <circle
                    r={on ? 10 : 5}
                    fill={
                      on ? colors[2] : words.includes(s) ? colors[0] : "#63799b"
                    }
                  />
                  <text y="-13" textAnchor="middle">
                    {s}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <Metrics
        items={{
          "Bits por símbolo": width,
          "Símbolos distintos": new Set(words).size,
          "Tempo por símbolo": f(1000 / baud) + " µs",
        }}
      />
    </>
  );
}
function Multiplex({ x, set }: any) {
  const { channels, mux, speed } = x,
    slot = Math.min(x.slot, channels - 1);
  const ids = Array.from({ length: channels }, (_, j) => j);
  const tdm = mux === "TDM";
  return (
    <>
      <div className="scope">
        <div>
          <b>
            {tdm
              ? "Quadros sucessivos"
              : mux === "FDM"
                ? "Bandas simultâneas"
                : "Canais ópticos simultâneos"}
          </b>
        </div>
        <svg viewBox={"0 0 720 " + (tdm ? 126 : channels * 42 + 14)}>
          {tdm
            ? [0, 1, 2].map((frame) => (
                <g key={frame}>
                  <text x={frame * 240 + 9} y="20">
                    Quadro {frame + 1}
                  </text>
                  {ids.map((j) => (
                    <g key={j} opacity={slot === j ? 1 : 0.4}>
                      <rect
                        x={240 * frame + (j * 236) / channels}
                        y="35"
                        width={236 / channels - 2}
                        height="70"
                        rx="4"
                        fill={colors[j]}
                      />
                      <text
                        style={{ fill: "#112040" }}
                        x={240 * frame + ((j + 0.5) * 236) / channels}
                        y="76"
                        textAnchor="middle"
                      >
                        {j + 1}
                      </text>
                    </g>
                  ))}
                </g>
              ))
            : ids.map((j) => (
                <g key={j} opacity={slot === j ? 1 : 0.55}>
                  <text x="5" y={28 + 42 * j}>
                    {mux === "FDM"
                      ? 10 + j * 2 + "–" + (11 + j * 2) + " MHz"
                      : 1470 + 20 * j + " nm"}
                  </text>
                  <polyline
                    fill="none"
                    stroke={colors[j]}
                    strokeWidth="2"
                    points={curve((t) =>
                      Math.sin(
                        t *
                          tau *
                          (mux === "FDM"
                            ? 10 + j * 2
                            : (22 * 1470) / (1470 + j * 20)),
                      ),
                    )
                      .map(
                        ([t, v]) =>
                          140 + t * 570 + "," + (23 + 42 * j + 14 * v),
                      )
                      .join(" ")}
                  />
                </g>
              ))}
        </svg>
      </div>
      <div className="row">
        {ids.map((j) => (
          <button
            key={j}
            onClick={() => set({ slot: j })}
            className={slot === j ? "active" : ""}
          >
            Fonte {j + 1}
          </button>
        ))}
      </div>
      <p>
        {tdm
          ? "A fonte destacada usa uma janela em cada quadro. Fração do tempo disponível de " +
            f(100 / channels) +
            "%."
          : mux === "FDM"
            ? "Cada faixa ilustrativa tem 1 MHz de largura e 1 MHz de guarda. A taxa em bits depende da modulação."
            : "Cores simbólicas para fontes no infravermelho. Os comprimentos de onda compartilham a mesma fibra."}
      </p>
      <small>
        Cada fonte gera {speed} Mbit/s. O modelo desconsidera cabeçalhos e
        sincronização.
      </small>
    </>
  );
}
function Fiber({ x }: any) {
  const mono = x.fiber === "Monomodo",
    loss = (mono ? 0.35 : 3) * x.km + 0.1 * x.splices + 1;
  const critical = (Math.asin(1.46 / 1.48) * 180) / Math.PI,
    confined = 90 - x.angle > critical;
  const pulse = (t: number, s: number) =>
    Math.exp(-((t - 0.5) ** 2) / (2 * s * s));
  const spread = 0.045 + x.km * (mono ? 0.001 : 0.014);
  return (
    <>
      <div className="scope">
        <div>
          <b>Núcleo · n = 1,48</b>
          <span>Casca · n = 1,46</span>
        </div>
        <svg viewBox="0 0 720 158">
          <rect width={720} height={158} fill="#637aff20" />
          <rect
            y="38"
            width={720}
            height={82}
            fill="#73efff18"
            stroke="#74deff"
          />
          <path d="M0 79H720" stroke={colors[0]} strokeWidth="3" />
          {!mono && (
            <polyline
              fill="none"
              stroke={colors[2]}
              strokeWidth="3"
              points={curve((t) => {
                const h = t * 720 * Math.tan((x.angle * Math.PI) / 180);
                return confined ? Math.abs(((h + 41) % 164) - 82) - 41 : -h;
              })
                .map(([t, y]) => 720 * t + "," + (79 + y))
                .join(" ")}
            />
          )}
        </svg>
      </div>
      <p>
        {mono
          ? "Modo fundamental representado pelo eixo. A propagação real é ondulatória."
          : "Raio adicional com incidência de " +
            (90 - x.angle) +
            "° em relação à normal. Ângulo crítico de " +
            f(critical) +
            "°. " +
            (confined
              ? "Reflexão interna total."
              : "O raio adicional escapa do núcleo.")}
      </p>
      <Scope
        name="Pulso de potência"
        end="Tempo relativo"
        lines={[
          curve((t) => pulse(t, 0.045)),
          curve(
            (t) => ((pulse(t, spread) * 0.045) / spread) * 10 ** (-loss / 10),
          ),
        ]}
      />
      <small>
        Azul — entrada de 1 mW de pico. Lilás — saída com dispersão ilustrativa.
        Perdas calculadas para luz guiada. O desenho não está em escala.
      </small>
      <Metrics
        items={{
          "Atenuação assumida": (mono ? "0,35" : "3") + " dB/km",
          Conectores: "2 × 0,50 dB",
          "Por emenda": "0,10 dB",
          "Potência transmitida": f(100 * 10 ** (-loss / 10)) + "%",
        }}
      />
    </>
  );
}
function Selector({ x, set, target }: any) {
  const [name, meters, speed, need] = cases[target - 2],
    valid = checks(target, x.medium, x.port);
  return (
    <>
      <h2>{name}</h2>
      <Metrics
        items={{
          Distância: meters + " m",
          "Taxa mínima": f(speed) + " Gbit/s",
          Requisito: need,
        }}
      />
      <p>
        {need === "fixo"
          ? "Enlace cabeado obrigatório."
          : need === "isolamento"
            ? "É necessário isolamento elétrico entre as pontas."
            : "Os usuários se deslocam durante a conexão."}
      </p>
      <div className="catalog">
        {media.map((m, j) => (
          <button
            key={j}
            className={j === x.medium ? "active" : ""}
            onClick={() => set({ medium: j })}
          >
            <b>{m.name}</b>
            <small>
              {m.meters} m · {f(m.speed)} Gbit/s
            </small>
            <span>Custo relativo {m.cost}</span>
          </button>
        ))}
      </div>
      <label>
        Interface nas extremidades
        <select value={x.port} onChange={(e) => set({ port: +e.target.value })}>
          {media.map((m, j) => (
            <option key={j} value={j}>
              {m.port}
            </option>
          ))}
        </select>
      </label>
      <div className="row">
        {["Interface", "Distância", "Taxa", "Requisito"].map((s, j) => (
          <span className="tag" key={s}>
            {valid[j] ? "✓" : "✗"} {s}
          </span>
        ))}
      </div>
      <small>
        Catálogo didático com kits fechados e custos relativos. Valores de
        alcance e vazão são premissas do cenário. A compatibilidade se refere às
        peças de cada kit.
      </small>
    </>
  );
}
export function PhysicalBench({ i, x, set, p }: any) {
  const [key, restart] = useState(0);
  function range(
    k: string,
    label: string,
    min: number,
    max: number,
    unit = "",
  ) {
    return (
      <label>
        {label} ·{" "}
        <b>
          {x[k]} {unit}
        </b>
        <input
          aria-label={label}
          type="range"
          min={min}
          max={max}
          value={x[k]}
          onChange={(e) => set({ [k]: +e.target.value })}
        />
      </label>
    );
  }
  function modes(k: string, options: readonly (string | number)[]) {
    return (
      <div className="row">
        {options.map((v) => (
          <button
            key={v}
            aria-pressed={x[k] === v}
            className={x[k] === v ? "active" : ""}
            onClick={() =>
              set({ [k]: v, ...(k === "mode" ? { symbol: 0 } : {}) })
            }
          >
            {v}
          </button>
        ))}
      </div>
    );
  }
  const binary = (
    <label>
      Sequência binária · até 16 bits
      <input
        aria-label="Sequência binária"
        className="binary"
        value={x.bits ?? ""}
        maxLength={16}
        onChange={(e) =>
          set({
            bits: e.target.value.replace(/[^01]/g, ""),
            ...(i === 7 ? { symbol: 0 } : {}),
          })
        }
      />
    </label>
  );
  let view,
    unit = "";
  if (i === 5) {
    unit = "Comprimento de onda (m)";
    const clean = (t: number) =>
      (Math.sin(tau * (x.freq * t + x.phase / 360)) * x.amp) / 10;
    const noisy = (t: number) =>
      clean(t) + x.noise * 0.035 * Math.sin(931 * t + Math.sin(337 * t) * 8);
    view = (
      <>
        <div className="fields">
          {range("freq", "Frequência", 1, 10, "MHz")}
          {range("amp", "Amplitude", 1, 8, "V")}
          {range("phase", "Fase", 0, 360, "°")}
          {range("velocity", "Velocidade", 1, 3, "× 10⁸ m/s")}
          {range("noise", "Ruído", 0, 5)}
        </div>
        <Scope
          lines={[
            curve(noisy),
            curve(clean),
            ...(x.digital
              ? [curve((t) => (noisy(t) >= 0 ? 0.92 : -0.92), 1800)]
              : []),
          ]}
          name="Tensão · ±10 V"
          end="0 a 1 µs"
        />
        <label>
          <input
            type="checkbox"
            checked={x.digital}
            onChange={(e) => set({ digital: e.target.checked })}
          />
          Mostrar decisão binária pelo limiar de 0 V
        </label>
        <small>
          Azul — sinal recebido com perturbação sintética. Lilás — senoide
          ideal. Amarelo — decisão digital em níveis ilustrativos.
        </small>
        <Metrics
          items={{
            Período: f(1000 / x.freq) + " ns",
            "Pico a pico ideal": 2 * x.amp + " V",
            "Ciclos em 1 µs": x.freq,
          }}
        />
      </>
    );
  } else if (i === 6) {
    unit = "Número de transições";
    const digital = (mode: string) => {
      const a = encode(x.bits, mode);
      return a.flatMap((v, j) => [
        [j / a.length, v * 0.8],
        [(j + 1) / a.length, v * 0.8],
      ]);
    };
    view = (
      <>
        {binary}
        {modes("coding", codings)}
        <Scope
          name={x.coding}
          end="Nível por bit"
          lines={[digital(x.coding)]}
          labels={[...x.bits]}
        />
        <p>
          {
            {
              "NRZ-L": "1 alto e 0 baixo.",
              NRZI: "Nível inicial baixo. O bit 1 inverte o nível no início e 0 conserva o nível.",
              Manchester: "1 sobe e 0 desce no meio do bit.",
              AMI: "0 usa o nível zero e cada 1 alterna a polaridade, começando positivo.",
            }[x.coding]
          }
        </p>
        <details>
          <summary>Comparar as quatro codificações</summary>
          {codings
            .filter((m) => m !== x.coding)
            .map((m) => (
              <Scope
                key={m}
                name={m}
                lines={[digital(m)]}
                labels={[...x.bits]}
              />
            ))}
        </details>
      </>
    );
  } else if (i === 7) {
    unit = "Taxa bruta (kbit/s)";
    view = (
      <>
        {modes("mode", modulations)}
        <div className="fields">
          {binary}
          {range("baud", "Taxa de símbolos", 1, 10, "kbaud")}
        </div>
        <Modem x={x} set={set} />
      </>
    );
  } else if (i === 8) {
    unit = "Taxa agregada (Mbit/s)";
    view = (
      <>
        {modes("mux", muxes)}
        <div className="fields">
          {range("channels", "Fontes", 2, 8)}
          {range("speed", "Taxa por fonte", 1, 10, "Mbit/s")}
        </div>
        <Multiplex x={x} set={set} />
      </>
    );
  } else if (i === 9) {
    unit = "Menor limite (kbit/s)";
    const snr = x.power / x.noise,
      ny = 2 * x.bw * Math.log2(x.levels),
      sh = x.bw * Math.log2(1 + snr);
    view = (
      <>
        <div className="fields">
          {range("bw", "Banda", 1, 10, "kHz")}
          {range("power", "Sinal recebido", 1, 32, "mW")}
          {range("noise", "Ruído", 1, 10, "mW")}
        </div>
        <b>Níveis de sinalização</b>
        {modes("levels", [2, 4, 8, 16])}
        <Metrics
          items={{
            "S/N linear": f(snr),
            "SNR em dB": f(10 * Math.log10(snr)) + " dB",
          }}
        />
        <Scope
          name="Limites para banda crescente"
          end={"0 a " + x.bw + " kHz"}
          lines={[curve((t) => (t * ny) / 80), curve((t) => (t * sh) / 80)]}
        />
        <p>
          Azul · Nyquist (canal ideal) — {f(ny)} kbit/s
          <br />
          Lilás · Shannon (canal com ruído) — {f(sh)} kbit/s
        </p>
        <small>
          Escala vertical de 0 a 80 kbit/s acima do eixo central. As potências
          são mantidas constantes ao variar a banda.
        </small>
        <a
          href="https://pld.cs.luc.edu/courses/346/sum07/formulas.html"
          target="_blank"
          rel="noreferrer"
        >
          Consultar fórmulas
        </a>
      </>
    );
  } else if (i === 10) {
    unit = "Perda total (dB)";
    view = (
      <>
        {modes("fiber", ["Monomodo", "Multimodo"])}
        <div className="fields">
          {range("km", "Distância", 1, 10, "km")}
          {range("splices", "Emendas", 0, 10)}
          {x.fiber === "Multimodo" &&
            range("angle", "Ângulo com o eixo", 1, 20, "°")}
        </div>
        <Fiber x={x} />
      </>
    );
  } else view = <Selector x={x} set={set} target={p.target} />;
  return (
    <div className="physical" key={key}>
      <div className="labhead">
        <span className="tag">Bancada virtual</span>
        <button
          onClick={() => {
            set(physical[i - 5].initial);
            restart(key + 1);
          }}
        >
          Restaurar parâmetros
        </button>
      </div>
      {view}
      <div className="call">
        <b>Objetivo da prática</b>
        <div>{physical[i - 5].task(p.target)}</div>
      </div>
      {unit && (
        <label>
          {unit}
          <input
            type="text"
            inputMode="decimal"
            maxLength={24}
            placeholder="Sua resposta · até duas casas decimais"
            value={x.answer}
            onChange={(e) => set({ answer: e.target.value })}
          />
        </label>
      )}
    </div>
  );
}
