import { useState } from "react";
import {
  Folder,
  Mail,
  MailCheck,
  Users,
  Network,
  Activity,
  Phone,
  Timer,
  Video,
  Layers,
  SlidersHorizontal,
  Radio,
  Lock,
  Key,
  Hash,
  PenTool,
  Handshake,
  ShieldCheck,
  Shield,
  Eye,
  BrickWall,
  Table,
  Scan,
  Waypoints,
  Cloud,
  Workflow,
  UserCheck,
  Monitor,
  Building,
  ArrowRight,
  Play,
  RotateCcw,
} from "lucide-react";
import {
  exercises,
  starting,
  isCrypto,
  seq,
  validConfig,
} from "../server/exercises";
import { distance, experiment } from "../server/practiceCrypto";
import "./advanced.css";

const icons = [
  Folder,
  Mail,
  MailCheck,
  Users,
  Network,
  Activity,
  Phone,
  Timer,
  Video,
  Layers,
  SlidersHorizontal,
  Radio,
  Lock,
  Key,
  Hash,
  PenTool,
  Handshake,
  ShieldCheck,
  Shield,
  Eye,
  BrickWall,
  Table,
  Scan,
  Waypoints,
  Cloud,
  Workflow,
  UserCheck,
  Monitor,
  Building,
];
const hints = [
  "Conte o canal de controle uma vez e cada canal de dados separadamente.",
  "Observe o que acontece com a mensagem depois de QUIT.",
  "Compare o domínio de From aos domínios autenticados.",
  "Conte os IDs pares entre 1 e o total de usuários.",
  "ifAdminStatus permite escrita. Observe a transição de up para down.",
  "Inclua a causa comum e todos os pontos de acesso dependentes.",
  "Desconte cinco pacotes por segundo de áudio.",
  "Confira se um pacote perdido já estaria atrasado antes de somar descartes.",
  "Observe a capacidade no meio do vídeo, com a margem de 20%.",
  "Compare o total TX de voz com a demanda de voz em dez intervalos.",
  "Some as saídas de cada política nos seis intervalos.",
  "O relay entra em uso quando o par direto falha.",
  "Compare os tamanhos dos dados e do resultado cifrado. O nonce é exibido à parte.",
  "Divida o comprimento em bits do módulo por oito.",
  "Cada dígito hexadecimal representa quatro bits. Compare a distância em bits.",
  "Verifique o documento antes e depois da mudança.",
  "Compare as impressões digitais de Ana e Bruno em cada sessão.",
  "Observe o estado de cada número de série na cadeia.",
  "Conte os voos de ida e volta anteriores aos dados do cliente.",
  "Uma falha de identidade interrompe a conexão antes de enviar o conteúdo.",
  "Leia a tabela de cima para baixo e multiplique os perfis aceitos pelo tamanho do lote.",
  "Procure uma associação ativa para cada retorno.",
  "Inclua também o evento com pontuação igual ao limiar.",
  "Em túnel, some o IP externo ao overhead do ESP e ao pacote original.",
  "O filtro retém metade do excesso distribuído. O menor limite determina a capacidade.",
  "Conte os caminhos proibidos para cada cliente.",
  "Uma identidade verificada não dispensa a conformidade do equipamento.",
  "Compare a diferença de horários de cada par de eventos com a janela selecionada.",
  "Multiplique os critérios atendidos por filial pela quantidade de filiais.",
];
export const advancedLabs = exercises.map((lab, i) => ({
  ...lab,
  icon: icons[i],
  intro: lab.title + " · " + lab.question,
  task: (t: number) =>
    lab.parameter +
    " = " +
    t +
    ". " +
    lab.objective +
    " " +
    lab.question +
    " Finalize a simulação e informe o valor.",
  hint: hints[i],
  initial: starting(i),
}));
const colors = ["#6bf4d2", "#ffcf74", "#b6acff"];
function Chart({ series, step, select, hourly }: any) {
  const n = series[0][1].length,
    max = Math.max(1, ...series.flatMap((s: any) => s[1])),
    px = (j: number) => 46 + (j * 530) / (n - 1),
    py = (v: number) => 175 - (v / max) * 148;
  return (
    <div className="adv-chart">
      <div className="adv-key">
        {series.map(([name, data], i) => (
          <span key={name} style={{ color: colors[i] }}>
            ● {name} {step && step <= n ? " · " + data[step - 1] : ""}
          </span>
        ))}
      </div>
      <svg viewBox="-34 0 650 210" role="img" aria-label="Evolução por amostra">
        {seq(5).map((j) => (
          <g key={j}>
            <path d={"M46 " + py((max * j) / 4) + "h530"} stroke="#ffffff28" />
            <text x="39" y={py((max * j) / 4) + 5} textAnchor="end">
              {+((max * j) / 4).toFixed(1)}
            </text>
          </g>
        ))}
        {seq(n).map((j) => (
          <text key={j} x={px(j)} y="199" textAnchor="middle">
            {hourly ? j + 8 + "h" : j + 1}
          </text>
        ))}
        {series.map(([name, data], k) => (
          <g key={name}>
            <polyline
              points={data.map((v, j) => px(j) + "," + py(v)).join(" ")}
              stroke={colors[k]}
              strokeWidth="3"
              strokeLinejoin="round"
              fill="none"
            />
            {data.map((v, j) => (
              <circle
                key={j}
                cx={px(j)}
                cy={py(v)}
                r={j === step - 1 ? 6 : 3}
                fill={colors[k]}
              />
            ))}
          </g>
        ))}
        {seq(n).map((j) => (
          <rect
            key={j}
            x={px(j) - 16}
            y="10"
            width="32"
            height="180"
            fill={step === j + 1 ? "#ffffff13" : "transparent"}
            onClick={() => select(j + 1)}
          >
            <title>
              {series.map(([s, v]) => s + " · " + v[j]).join(" / ")}
            </title>
          </rect>
        ))}
      </svg>
    </div>
  );
}
function Evidence({ k, x }: { k: number; x: any }) {
  const labels = [
    ["Nonce ou contador", "Cifra em hexadecimal", "Leitura"],
    ["Impressão da chave pública", "Cifra em hexadecimal", "Leitura"],
    ["Original", "Comparação"],
    ["Chave pública", "Assinatura", "Original", "Segunda verificação"],
  ][k - 12];
  return (
    <div className="adv-proof">
      <b>Resultados locais</b>
      {x.proof.map((v: string, j: number) => (
        <div key={j}>
          <small>
            {labels?.[j] ??
              "Sessão " +
                (1 + Math.floor(j / 2)) +
                " · " +
                (j % 2 ? "Bruno" : "Ana")}
          </small>
          <code>{v}</code>
        </div>
      ))}
      {k === 14 && <b>Distância · {distance(x.proof[0], x.proof[1])} bits</b>}
      {k === 16 && (
        <b>
          Pares iguais ·{" "}
          {x.proof.filter((s, j) => j % 2 === 0 && s === x.proof[j + 1]).length}
        </b>
      )}
    </div>
  );
}
export function AdvancedBench({ i, x, set, p }: any) {
  const k = i - 53,
    lab = advancedLabs[k],
    Icon = lab.icon,
    local = isCrypto(k),
    [busy, run] = useState(false),
    [error, report] = useState("");
  const reset = () => {
    report("");
    set(starting(k));
  };
  if (!validConfig(k, x.config))
    return <button onClick={reset}>Reiniciar cenário</button>;
  const { events, stats, series, table } = lab.run(x.amount, x.config, x.text),
    last = events.length,
    step = Math.min(last, x.step),
    done = last === step && (!local || x.proof.length > 0);
  const edit = (patch: any) => {
    report("");
    set({ ...patch, step: 0, answer: "", proof: [] });
  };
  const select = (step: number) => set({ step });
  async function finish() {
    if (!local) {
      select(last);
      return;
    }
    run(true);
    report("");
    try {
      const proof = await experiment(k, x.amount, x.config, x.text);
      set({ proof, step: last });
    } catch (e) {
      report("Operação indisponível. " + (e as Error).message);
    } finally {
      run(false);
    }
  }
  const theme =
    k < 6
      ? "Serviços de rede"
      : k < 12
        ? "Multimídia e QoS"
        : k < 20
          ? "Criptografia e TLS"
          : "Segurança de redes";
  return (
    <div className="physical ip-lab advanced">
      <div className="labhead">
        <span className="tag">{theme}</span>
        <button disabled={busy} onClick={reset}>
          <RotateCcw size={15} /> Restaurar parâmetros
        </button>
      </div>
      <div className="adv-fields">
        <label>
          {lab.parameter} · {x.amount}
          <input
            aria-label={lab.parameter}
            type="range"
            min="2"
            max="8"
            value={x.amount}
            disabled={busy}
            onChange={(e) => edit({ amount: +e.target.value })}
          />
        </label>
        {lab.fields.map(([name, ...opts], j) => (
          <label key={name}>
            {name}
            <select
              disabled={busy}
              value={x.config[j]}
              onChange={(e) =>
                edit({
                  config: x.config.map((v, l) =>
                    j === l ? +e.target.value : v,
                  ),
                })
              }
            >
              {opts.map((s, l) => (
                <option value={l} key={l}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {local && (
        <>
          <p>
            Use dados fictícios. As chaves privadas são temporárias. O texto e
            os resultados exibidos podem integrar a entrega.
          </p>
          {k !== 16 && (
            <label>
              Texto do experimento
              <input
                value={x.text}
                maxLength={32}
                disabled={busy}
                onChange={(e) => edit({ text: e.target.value })}
              />
            </label>
          )}
        </>
      )}
      <div className="ip-panel">
        <div className="w-between">
          <b className="adv-title">
            <Icon size={22} />
            {lab.title}
          </b>
          <span className="w-time">
            {done ? "Concluído" : step ? "Em execução" : "Prévia"} · {step}/
            {last}
          </span>
        </div>
        <div className="adv-stats">
          {stats.map(([name, value]) => (
            <div key={name}>
              <small>{name}</small>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        {series.length > 0 && (
          <Chart
            {...{ series, step }}
            hourly={k === 5}
            select={(n) => select(Math.min(last, n))}
          />
        )}
        {k === 18 && (
          <div className="adv-ladder">
            <div className="adv-tls">
              <b>Cliente</b>
              <b>Servidor</b>
            </div>
            {events.map((event, j) => {
              const back = event.startsWith("Servidor"),
                localOnly = !event.includes("→");
              return (
                <div
                  key={j}
                  className={"adv-flight " + (step === j + 1 ? "current" : "")}
                >
                  {j < step ? (
                    <>
                      <small>
                        {localOnly
                          ? "Cliente · operação local"
                          : back
                            ? "◀ Servidor para cliente"
                            : "Cliente para servidor ▶"}
                      </small>
                      <span>{event.split(" · ").slice(1).join(" · ")}</span>
                    </>
                  ) : (
                    <small>Etapa {j + 1} · aguardando</small>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <div className="adv-current" aria-live="polite">
          {step
            ? events[step - 1]
            : "Avance pelos eventos ou execute o cenário completo."}
        </div>
        <div className="adv-track">
          {events.map((s, j) => (
            <button
              disabled={busy}
              key={j}
              aria-label={"Evento " + (j + 1)}
              title={s}
              onClick={() => select(j + 1)}
              className={j < step ? "read" : ""}
            >
              {j + 1}
            </button>
          ))}
        </div>
        {local && x.proof.length > 0 && <Evidence {...{ k, x }} />}
      </div>
      <div className="row">
        <button disabled={busy || !step} onClick={() => select(step - 1)}>
          Voltar
        </button>
        <button
          disabled={busy || step === last}
          onClick={() => select(step + 1)}
        >
          <ArrowRight size={16} /> Avançar
        </button>
        <button
          className="primary"
          disabled={busy || (local && !x.text.trim())}
          onClick={finish}
        >
          <Play size={16} />
          {busy
            ? "Calculando…"
            : local
              ? "Executar operação"
              : "Executar cenário"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {table.length > 0 && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {table[0].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.slice(1).map((r, j) => (
                <tr key={j}>
                  {r.map((v, l) => (
                    <td key={l}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {step > 0 && (
        <details className="adv-history">
          <summary>Histórico de eventos · {step}</summary>
          <ol className="w-log">
            {events.slice(0, step).map((v, j) => (
              <li key={j}>{v}</li>
            ))}
          </ol>
        </details>
      )}
      <label>
        {lab.question}
        <input
          inputMode="numeric"
          placeholder="Sua resposta"
          value={x.answer}
          onChange={(e) =>
            set({ answer: e.target.value.replace(/\D/g, "").slice(0, 5) })
          }
        />
      </label>
      <div className="call">
        <b>Objetivo da prática</b>
        <div>{lab.task(p.target)}</div>
      </div>
    </div>
  );
}
