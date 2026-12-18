import { useState } from "react";
import {
  RotateCcw,
  ChevronRight,
  Monitor,
  Server,
  ArrowLeftRight,
} from "lucide-react";
import {
  seq,
  dotted,
  kind4,
  subnet,
  departments,
  needs,
  plan,
  header,
  fragments,
  neighbor,
  configSteps,
  configModes,
  ipv6,
  ip6Example,
} from "../server/ip";
import { networkLabs } from "./network";
import "./network.css";
const fmt = (n: number) => n.toLocaleString("pt-BR");
const hex = (n: number, width = 2) =>
  n.toString(16).toUpperCase().padStart(width, "0");
const palette = ["#245dda", "#7550d5", "#007c83", "#ba5368"];
function Options({ labels, value, edit }: any) {
  return (
    <div className="row">
      {labels.map((s, j) => (
        <button
          key={s}
          aria-pressed={j === value}
          className={j === value ? "active" : ""}
          onClick={() => edit(j)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
function Version({ x, set }: any) {
  return (
    <Options
      labels={["IPv4", "IPv6"]}
      value={x.version === 4 ? 0 : 1}
      edit={(v) => set({ version: v ? 6 : 4 })}
    />
  );
}
function Stats({ items }: any) {
  return (
    <div className="metrics">
      {Object.entries(items).map(([s, v]) => (
        <div key={s}>
          <small>{s}</small>
          <b>{String(v)}</b>
        </div>
      ))}
    </div>
  );
}
function Field({ x, set, k, label, numeric = false }: any) {
  return (
    <label>
      {label}
      <input
        autoComplete="off"
        aria-label={label}
        spellCheck={false}
        className="ip-value"
        value={x[k]}
        maxLength={50}
        inputMode={numeric ? "numeric" : "text"}
        onChange={(e) => set({ [k]: e.target.value })}
      />
    </label>
  );
}
function Range({ x, set, k, label, min, max }: any) {
  return (
    <label>
      {label} · <b>{x[k]}</b>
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
function Numeric({ value, min, max, edit, label }: any) {
  const [draft, write] = useState<string | null>(null);
  return (
    <label>
      {label}
      <input
        aria-label={label}
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onBlur={() => write(null)}
        onChange={(e) => {
          const s = e.target.value;
          write(s);
          if (s !== "" && Number.isInteger(+s) && +s >= min && +s <= max)
            edit(+s);
        }}
      />
      {draft !== null && (draft === "" || +draft !== value) && (
        <small>
          Use um inteiro entre {min} e {max}.
        </small>
      )}
    </label>
  );
}
function IPv4({ x, set }: any) {
  const s = subnet(x.ip, x.prefix);
  return (
    <>
      <div className="fields">
        <Field {...{ x, set }} k="ip" label="Endereço IPv4" />
        <Range
          {...{ x, set }}
          k="prefix"
          label="Prefixo CIDR"
          min={0}
          max={32}
        />
      </div>
      <div className="row">
        {[8, 16, 24, 26, 28, 30, 31, 32].map((n) => (
          <button
            className={x.prefix === n ? "active" : ""}
            key={n}
            onClick={() => set({ prefix: n })}
          >
            /{n}
          </button>
        ))}
      </div>
      {!s ? (
        <p role="alert">
          Digite quatro octetos de 0 a 255, sem zeros à esquerda.
        </p>
      ) : (
        <>
          <div className="ip-panel">
            <div className="labhead">
              <strong>
                {x.ip}/{x.prefix}
              </strong>
              <span>{kind4(s.n)}</span>
            </div>
            <div className="ip-bits">
              {seq(4).map((j) => (
                <div key={j}>
                  <strong>{x.ip.split(".")[j]}</strong>
                  {["Endereço", "Máscara", "Rede"].map((name, r) => (
                    <div className="ip-octet" key={name}>
                      {seq(8).map((k) => {
                        const pos = 8 * j + k,
                          mask = 2 ** (31 - pos),
                          on = !!([s.n, 2 ** 32 - s.size, s.start][r] & mask);
                        const style =
                          pos < x.prefix ? "prefix-bit" : "host-bit";
                        return r === 0 ? (
                          <button
                            key={k}
                            aria-label={"Bit " + (pos + 1)}
                            aria-pressed={on}
                            className={style}
                            onClick={() =>
                              set({ ip: dotted((s.n ^ mask) >>> 0) })
                            }
                          >
                            {+on}
                          </button>
                        ) : (
                          <span key={k} className={style}>
                            {+on}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="labhead">
              <span style={{ color: "#76e6ff" }}>● Rede · {x.prefix} bits</span>
              <span style={{ color: "#d0b5ff" }}>
                ● Host · {32 - x.prefix} bits
              </span>
            </div>
            <small>
              De cima para baixo · endereço, máscara e resultado do AND. Toque
              em um bit do endereço para invertê-lo.
            </small>
          </div>
          <Stats
            items={{
              Máscara: s.mask,
              "Endereços no bloco": fmt(s.size),
              "Bits de host": 32 - x.prefix,
            }}
          />
          <div className="ip-strip">
            {seq(32).map((j) => (
              <i
                key={j}
                style={{ background: j < x.prefix ? "#2476df" : "#9562e2" }}
              />
            ))}
          </div>
          {x.prefix >= 31 && (
            <p>
              {x.prefix === 31
                ? "Enlace ponto a ponto conforme RFC 3021. Os dois endereços são utilizáveis."
                : "Rota de host. O prefixo representa um único endereço."}
            </p>
          )}
          <details>
            <summary>Conferir os cálculos e o intervalo de hosts</summary>
            <Stats
              items={{
                Rede: s.network,
                Broadcast: s.broadcast,
                "Hosts utilizáveis": fmt(s.hosts),
              }}
            />
            <b>
              {s.first} → {s.last}
            </b>
            <p>
              O bloco contém 2 elevado a {32 - x.prefix} endereços.{" "}
              {x.prefix < 31
                ? "O cálculo de hosts considera uma sub-rede unicast convencional, descontando rede e broadcast."
                : "Não há broadcast dirigido."}{" "}
              Em prefixos especiais, a disponibilidade real depende da
              finalidade do bloco.
            </p>
          </details>
        </>
      )}
      <div className="fields">
        <Field {...{ x, set }} k="network" label="Endereço de rede" />
        <Field {...{ x, set }} k="broadcast" label="Broadcast" />
        <Field {...{ x, set }} k="hosts" label="Hosts utilizáveis" numeric />
      </div>
    </>
  );
}
function Vlsm({ x, set, p }: any) {
  const rows = plan(x.rows),
    base = "192.168.10.",
    demands = needs(p.target);
  function edit(i, k, v) {
    set({
      rows: x.rows.map((r, j) =>
        j === i ? r.map((a, b) => (b === k ? v : a)) : r,
      ),
    });
  }
  const slots = seq(256).map((v) =>
    rows
      .map((r, i) => (v >= r.start && v <= r.end ? i : -1))
      .filter((i) => i >= 0),
  );
  const free = slots.filter((v) => !v.length).length,
    overlap = slots.filter((v) => v.length > 1).length;
  return (
    <>
      <div className="labhead">
        <h3>192.168.10.0/24</h3>
        <button
          onClick={() =>
            set({ rows: x.rows.map((r, j) => [demands[j], r[1], r[2]]) })
          }
        >
          Usar demandas do desafio
        </button>
      </div>
      <div className="ip-panel">
        <div className="labhead">
          <b>Mapa de alocação</b>
          <span>256 endereços</span>
        </div>
        <div className="ip-segments">
          {rows.map((r, j) => (
            <div className="ip-row" key={j}>
              <small>{departments[j]}</small>
              <div>
                <span
                  style={{
                    left: r.start / 2.56 + "%",
                    width: Math.min(256 - r.start, r.size) / 2.56 + "%",
                    background: palette[j],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="ip-row">
          <small>Conjunto</small>
          <div className="ip-blocks">
            {slots.map((v, i) => (
              <span
                key={i}
                title={
                  base +
                  i +
                  " · " +
                  (v.map((n) => departments[n]).join(", ") || "Livre")
                }
                style={{
                  background:
                    v.length > 1
                      ? "#ff9355"
                      : v.length
                        ? palette[v[0]]
                        : "transparent",
                }}
              />
            ))}
          </div>
        </div>
        <div className="ip-row">
          <small>Último octeto</small>
          <div className="ip-axis">
            {[0, 64, 128, 192, 255].map((n) => (
              <small key={n}>.{n}</small>
            ))}
          </div>
        </div>
        <small>Laranja · blocos sobrepostos　 Cinza · endereços livres</small>
      </div>
      <Stats
        items={{
          Livres: free,
          "Em sobreposição": overlap,
          "Blocos válidos":
            rows.filter((r) => !r.errors.length).length + " / 4",
        }}
      />
      <div className="ip-plans">
        {rows.map((r, i) => (
          <div key={i} style={{ borderTop: "4px solid " + palette[i] }}>
            <b>{departments[i]}</b>
            <div className="ip-grid3">
              <Numeric
                label={"Hosts"}
                min={1}
                max={254}
                value={r.demand}
                edit={(v) => edit(i, 0, v)}
              />
              <Numeric
                label="Início"
                min={0}
                max={255}
                value={r.start}
                edit={(v) => edit(i, 1, v)}
              />
              <label>
                Prefixo
                <select
                  aria-label={"Prefixo " + departments[i]}
                  value={r.prefix}
                  onChange={(e) => edit(i, 2, +e.target.value)}
                >
                  {seq(7).map((j) => (
                    <option key={j} value={24 + j}>
                      /{24 + j}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <code>
              {base + r.start}/{r.prefix} →{" "}
              {r.end > 255 ? "fora do bloco" : "." + r.end}
            </code>
            <small>Capacidade · {r.capacity} hosts</small>
            {r.errors.length ? (
              <small className="ip-warn">{r.errors.join(" · ")}</small>
            ) : (
              <small>
                ✓ Hosts de .{r.start + 1} a .{r.end - 1}
                {r.size / 2 - 2 >= r.demand
                  ? " · é possível reduzir o bloco"
                  : ""}
              </small>
            )}
          </div>
        ))}
      </div>
      <small>
        Edite o último octeto do início, a quantidade de hosts e o prefixo. O
        mapa exibe apenas o trecho dentro do /24.
      </small>
    </>
  );
}
function Headers({ x, set }: any) {
  const v4 = x.version === 4,
    raw = header(x.version, x.bytes, x.ttl, x.proto, x.traffic, x.flow);
  const fields = v4
    ? [
        ["Versão", 4, "4"],
        ["IHL", 4, "5"],
        ["DS/ECN", 8, x.traffic],
        ["Total Length", 16, x.bytes + 20],
        ["Identification", 16, "0x1234"],
        ["Flags", 3, "DF"],
        ["Offset", 13, 0],
        ["TTL", 8, x.ttl],
        ["Protocol", 8, x.proto],
        ["Checksum", 16, "0x" + hex(raw[10] * 256 + raw[11], 4)],
        ["Origem", 32, "192.0.2.10"],
        ["Destino", 32, "198.51.100.20"],
      ]
    : [
        ["Versão", 4, "6"],
        ["Traffic Class", 8, x.traffic],
        ["Flow Label", 20, x.flow],
        ["Payload Length", 16, x.bytes],
        ["Next Header", 8, x.proto],
        ["Hop Limit", 8, x.ttl],
        ["Origem", 32, "2001:db8:1::10"],
        ["Destino", 32, "2001:db8:2::20"],
      ];
  return (
    <>
      <Version {...{ x, set }} />
      <div className="fields">
        {[
          ["bytes", "Dados (bytes)", 20, 65000],
          ["ttl", v4 ? "TTL" : "Hop Limit", 1, 255],
          ["traffic", v4 ? "DS/ECN" : "Traffic Class", 0, 255],
          ...(v4 ? [] : [["flow", "Flow Label", 0, 1048575]]),
        ].map(([k, name, min, max]) => (
          <Numeric
            key={k}
            label={name}
            min={min}
            max={max}
            value={x[k]}
            edit={(v) => set({ [k]: v })}
          />
        ))}
        <label>
          Transporte
          <select
            value={x.proto}
            onChange={(e) => set({ proto: +e.target.value })}
          >
            <option value={6}>TCP · 6</option>
            <option value={17}>UDP · 17</option>
          </select>
        </label>
      </div>
      <div className="ip-panel">
        <div className="labhead">
          <b>Cabeçalho IPv{x.version}</b>
          <span>{raw.length} bytes</span>
        </div>
        <div className="ip-header">
          {fields.map(([name, n, v], i) => (
            <div
              key={name}
              style={{
                gridColumn: "span " + n,
                gridRow: !v4 && i >= 6 ? "span 4" : "span 1",
              }}
            >
              <small>{name}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
        <small>
          32 bits por linha. Campos IPv6 de origem e destino ocupam quatro
          linhas cada.
        </small>
        <code>{raw.map((b) => hex(b)).join(" ")}</code>
      </div>
      <details>
        <summary>Comparar o mesmo conteúdo em IPv4 e IPv6</summary>
        <p>
          IPv4 · 20 B de cabeçalho e {x.bytes + 20} B no pacote. O checksum muda
          quando o TTL muda.
        </p>
        <p>
          IPv6 · 40 B de cabeçalho e {x.bytes + 40} B no pacote. O campo de
          comprimento não inclui o cabeçalho base.
        </p>
      </details>
      <Field {...{ x, set }} k="answer" label="Tamanho total (bytes)" numeric />
    </>
  );
}
function Fragment({ x, set }: any) {
  const v4 = x.version === 4,
    parts = fragments(x.bytes, x.mtu, x.version, x.df, x.source);
  const total = x.bytes + (v4 ? 20 : 40);
  return (
    <>
      <Version {...{ x, set }} />
      <div className="fields">
        <Numeric
          label="Dados (bytes)"
          value={x.bytes}
          min={1}
          max={65000}
          edit={(v) => set({ bytes: v })}
        />
        <Numeric
          label="MTU (bytes)"
          value={x.mtu}
          min={1280}
          max={9000}
          edit={(v) => set({ mtu: v })}
        />
      </div>
      <label>
        <input
          type="checkbox"
          checked={v4 ? x.df : x.source}
          onChange={(e) => set({ [v4 ? "df" : "source"]: e.target.checked })}
        />
        {v4
          ? "DF · impedir fragmentação"
          : "Fragmentar na origem após receber Packet Too Big"}
      </label>
      <div className="ip-panel">
        <div className="labhead">
          <b>Datagrama · {fmt(total)} B</b>
          <span>MTU · {fmt(x.mtu)} B</span>
        </div>
        <div className="ip-fragments">
          {parts.map((a, i) => (
            <span
              key={i}
              style={{ flexGrow: a.data, background: palette[i % 4] }}
              title={a.data + " bytes de dados"}
            >
              {parts.length < 12 ? i + 1 : ""}
            </span>
          ))}
        </div>
        <small>
          {!parts.length
            ? v4
              ? "Descartado · ICMP tipo 3, código 4. DF impede a fragmentação."
              : "Descartado no roteador · ICMPv6 Packet Too Big indica a MTU do enlace."
            : parts.length === 1
              ? "Cabe em um único pacote."
              : (v4
                  ? "O roteador fragmenta o pacote."
                  : "A origem envia fragmentos com mais 8 bytes de cabeçalho de fragmentação.") +
                " Cada faixa representa a carga de um fragmento."}
        </small>
      </div>
      {parts.length > 0 && (
        <div className="scroll ip-table">
          <table>
            <thead>
              <tr>
                {[
                  "Nº",
                  "Dados (B)",
                  "Total (B)",
                  "Início (B)",
                  "Offset × 8 B",
                  v4 ? "MF" : "M",
                ].map((v) => (
                  <th key={v}>{v}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {parts.map((a, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{a.data}</td>
                  <td>{a.total}</td>
                  <td>{a.offset * 8}</td>
                  <td>{!v4 && parts.length === 1 ? "—" : a.offset}</td>
                  <td>{!v4 && parts.length === 1 ? "—" : +a.more}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <small>
        MTU de 1280 a 9000 B. Sem opções IPv4 ou outras extensões IPv6. O
        indicador MF ou M vale 1 quando há mais fragmentos. Em pacote IPv6 sem
        fragmentação, os campos de fragmentação não existem.
      </small>
      <div className="fields">
        <Field
          {...{ x, set }}
          k="count"
          label="Quantidade de fragmentos"
          numeric
        />
        <Field
          {...{ x, set }}
          k="offset"
          label="Offset final (unidades de 8 B)"
          numeric
        />
      </div>
    </>
  );
}

function Exchange({ steps, step, advance, restart, peer }: any) {
  return (
    <>
      <div className="ip-panel">
        <div className="ip-exchange">
          <Monitor />
          <span>
            <ArrowLeftRight /> {peer}
          </span>
          <Server />
        </div>
        <div className="ip-track">
          {steps.map(([label], i) => (
            <span className={i < step ? "sent" : ""} key={i}>
              {label}
            </span>
          ))}
        </div>
        {step > 0 && step <= steps.length ? (
          <div aria-live="polite">
            <b>{steps[step - 1][1]}</b>
            <p>{steps[step - 1][2]}</p>
          </div>
        ) : (
          <small>
            Avance uma etapa por vez para observar a troca de mensagens.
          </small>
        )}
      </div>
      <div className="row">
        <button onClick={restart}>
          <RotateCcw />
          Nova sequência
        </button>
        <button
          className="primary"
          disabled={step >= steps.length}
          onClick={advance}
        >
          Próxima etapa
          <ChevronRight />
        </button>
        <small>
          {step} / {steps.length}
        </small>
      </div>
    </>
  );
}
function Neighbor({ x, set }: any) {
  const { version, host, step, events } = x,
    v4 = version === 4,
    target = neighbor(version, host);
  const key = ([v, h]) => v + ":" + h;
  const keys = events.map(key);
  const hit = keys
    .slice(0, step === 3 ? events.length - 1 : events.length)
    .includes(key([version, host]));
  const steps = hit
    ? [
        ["Cache", "Origem", "Entrada local válida para " + target.ip + "."],
        [
          "Consulta local",
          "Tabela → interface",
          "Nenhum pacote de resolução foi enviado.",
        ],
        [
          "Entrega",
          "Origem → vizinho",
          "Encaminhamento usando " + target.mac + ".",
        ],
      ]
    : [
        ["Busca", "Origem", "O cache ainda não contém " + target.ip + "."],
        [
          v4 ? "ARP Request" : "NS",
          v4 ? "Origem → ff:ff:ff:ff:ff:ff" : "Origem → " + target.group,
          "Quem possui " + target.ip + "?",
        ],
        [
          v4 ? "ARP Reply" : "NA",
          "Vizinho → origem",
          "Resposta unicast. Registrar " + target.ip + " → " + target.mac + ".",
        ],
      ];
  return (
    <>
      <Options
        labels={["ARP · IPv4", "NDP · IPv6"]}
        value={v4 ? 0 : 1}
        edit={(i) => set({ version: i ? 6 : 4, step: 0 })}
      />
      <Range
        x={x}
        k="host"
        min={2}
        max={99}
        label="Vizinho"
        set={(patch) => set({ ...patch, step: 0 })}
      />
      <p>
        Destino · <code>{target.ip}</code>
      </p>
      <Exchange
        peer="LAN local"
        steps={steps}
        step={step}
        restart={() => set({ step: 0 })}
        advance={() =>
          set({
            step: step + 1,
            ...(step === 2
              ? { events: [...events, [version, host]].slice(-32) }
              : {}),
          })
        }
      />
      <h3>Cache da estação</h3>
      {!events.length ? (
        <p>Nenhuma entrada.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>IP</th>
                <th>MAC</th>
                <th>Consultas</th>
              </tr>
            </thead>
            <tbody>
              {events.map(([v, h], j) => {
                if (keys.indexOf(keys[j]) !== j) return null;
                const n = neighbor(v, h);
                return (
                  <tr key={j}>
                    <td>{n.ip}</td>
                    <td>{n.mac}</td>
                    <td>{keys.filter((k) => k === keys[j]).length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <button onClick={() => set({ events: [], step: 0 })}>Limpar cache</button>
      <small>
        Modelo de resolução local com as últimas 32 consultas concluídas, sem
        expiração por tempo. O número do vizinho é decimal e aparece em
        hexadecimal no IPv6 e no MAC.
      </small>
    </>
  );
}
function Configuration({ x, set }: any) {
  const { mode, id, step, events } = x,
    steps = configSteps(mode, id);
  const done = step === steps.length;
  return (
    <>
      <Options
        labels={configModes}
        value={mode}
        edit={(m) => set({ mode: m, step: 0 })}
      />
      <Range
        x={x}
        set={(patch) => set({ ...patch, step: 0 })}
        k="id"
        label="Número da rede"
        min={1}
        max={254}
      />
      <Exchange
        peer={
          mode === 0
            ? "Servidor DHCPv4"
            : mode === 1
              ? "Roteador e servidor DHCPv6"
              : "Roteador IPv6"
        }
        steps={steps}
        step={step}
        restart={() => set({ step: 0 })}
        advance={() =>
          set({
            step: step + 1,
            ...(step + 1 === steps.length
              ? { events: [...events, [mode, id]].slice(-16) }
              : {}),
          })
        }
      />
      {done && (
        <Stats
          items={{
            Endereço:
              mode === 0
                ? "192.168." + id + ".10/24"
                : "2001:db8:" + id + "::10/64",
            "Roteador padrão": mode === 0 ? "192.168." + id + ".1" : "fe80::1",
          }}
        />
      )}
      <h3>Configurações concluídas</h3>
      {events.length ? (
        <div className="row">
          {events.map(([m, n], j) => (
            <span className="tag" key={j}>
              {configModes[m]} · rede {n}
            </span>
          ))}
        </div>
      ) : (
        <p>Conclua a primeira sequência para registrar a configuração.</p>
      )}
      <small>
        Histórico das últimas 16 configurações. Cenários independentes, com
        prefixo IPv6 anunciado por RA, endereço link-local já disponível, DAD
        sem conflito e sem renovação de concessões. No IPv6, a identificação da
        rede é escrita como grupo hexadecimal.
      </small>
    </>
  );
}
function IPv6({ x, set, p }: any) {
  const a = ipv6(x.ip, x.prefix);
  return (
    <>
      <div className="row">
        {[
          [ip6Example(p.target), "Desafio"],
          ["fe80::1", "Link-local"],
          ["fd12:3456::9", "ULA"],
          ["ff02::1", "Multicast"],
          ["::1", "Loopback"],
          ["::ffff:192.0.2.1", "IPv4 mapeado"],
        ].map(([ip, s]) => (
          <button key={s} onClick={() => set({ ip })}>
            {s}
          </button>
        ))}
      </div>
      <Field {...{ x, set }} k="ip" label="Endereço IPv6" />
      <Range
        {...{ x, set }}
        k="prefix"
        label="Prefixo IPv6"
        min={0}
        max={128}
      />
      <div className="row">
        {[32, 48, 56, 64, 96, 128].map((n) => (
          <button
            className={x.prefix === n ? "active" : ""}
            key={n}
            onClick={() => set({ prefix: n })}
          >
            /{n}
          </button>
        ))}
      </div>
      {a ? (
        <>
          <div className="ip-panel">
            <div className="labhead">
              <b>{a.kind}</b>
              <span>
                {x.prefix} bits de prefixo · {128 - x.prefix} bits restantes
              </span>
            </div>
            <div className="ip-v6">
              {a.full.split(":").map((s, j) => (
                <b
                  key={j}
                  style={{
                    background:
                      "linear-gradient(90deg,#12678d " +
                      clampPct(x.prefix, j) +
                      "%,#6146a1 " +
                      clampPct(x.prefix, j) +
                      "%)",
                  }}
                >
                  {s}
                </b>
              ))}
            </div>
            <small>
              Azul · prefixo　 Lilás · bits restantes. Cada grupo representa 16
              bits.
            </small>
            <code>{a.full}</code>
          </div>
          <details>
            <summary>Conferir representação canônica e prefixo</summary>
            <Stats
              items={{
                Comprimido: a.canonical,
                Rede: a.network + "/" + x.prefix,
              }}
            />
          </details>
        </>
      ) : (
        <p role="alert">
          Endereço inválido. Confira os grupos hexadecimais e use no máximo um
          ::.
        </p>
      )}
      <Field {...{ x, set }} k="short" label="Endereço canônico" />
      <Field {...{ x, set }} k="network" label="Rede com prefixo" />
    </>
  );
}
function clampPct(p: number, j: number) {
  return Math.min(100, Math.max(0, ((p - j * 16) * 100) / 16));
}
const panels = [IPv4, Vlsm, Headers, Fragment, Neighbor, Configuration, IPv6];
export function IpBench({ i, x, set, p }: any) {
  const index = i - 24,
    lab = networkLabs[index],
    Panel = panels[index];
  const [reset, restart] = useState(0);
  return (
    <div className="physical ip-lab">
      <div className="labhead">
        <span className="tag">Bancada IP</span>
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
      <Panel key={reset} {...{ x, set, p }} />
      <div className="call">
        <b>Objetivo da prática</b>
        <div>{lab.task(p.target)}</div>
      </div>
    </div>
  );
}
