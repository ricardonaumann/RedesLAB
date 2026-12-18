import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "motion/react";
import {
  Waypoints,
  ArrowRight,
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Home,
  BookOpen,
  ChartColumn,
  Users,
  Settings2,
  LogOut,
  Menu,
  Monitor,
  ChevronDown,
  GraduationCap,
  CheckCircle2,
  ChevronRight,
  KeyRound,
  PanelLeft,
  School,
  Award,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { Art } from "./Art";
import { Bench, state, titles, icons, intro, lessons, labNumber } from "./labs";
import { Admin, Records, Editor } from "./manage";

const sessionEvents = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("redeslab-session");
if (sessionEvents) sessionEvents.onmessage = () => location.reload();

export async function api(action: string, data: any = {}) {
  const r = await fetch("/api/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Lab": "1" },
    body: JSON.stringify(data),
    keepalive: true,
  });
  const b = await r.json().catch(() => ({ message: "Serviço indisponível." }));
  if (!r.ok) {
    if (r.status === 401 && action !== "login" && action !== "state")
      location.reload();
    throw Object.assign(Error(b.message), { status: r.status });
  }
  if (action === "logout" || action === "login") sessionEvents?.postMessage("changed");
  return b;
}
export function Form({ children, submit, button, primary = true }: any) {
  const [busy, wait] = useState(false),
    [err, error] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const el = e.currentTarget;
        wait(true);
        error("");
        try {
          await submit(Object.fromEntries(new FormData(el)));
          el.reset();
        } catch (e) {
          error(e.message);
        } finally {
          wait(false);
        }
      }}
    >
      {children}
      {err && <p role="alert">{err}</p>}
      <button disabled={busy} className={primary ? "primary" : ""}>
        {busy ? "Aguarde…" : button}
        <ArrowRight />
      </button>
    </form>
  );
}
export function Fields() {
  return (
    <>
      <label>
        Nome completo
        <input name="name" maxLength={120} required />
      </label>
      <label>
        E-mail
        <input name="email" maxLength={200} type="email" required />
      </label>
      <label>
        Matrícula
        <input
          name="reg"
          maxLength={40}
          pattern={"[a-zA-Z0-9._\\-]+"}
          required
        />
      </label>
      <label>
        Senha
        <input
          name="password"
          type="password"
          placeholder="Mínimo de 10 caracteres"
          autoComplete="new-password"
          minLength={10}
          required
        />
      </label>
    </>
  );
}
function Brand() {
  return (
    <div className="brand">
      <span>
        <Waypoints />
      </span>
      Redes<b>LAB</b>
    </div>
  );
}
function Auth({ refresh, theme }: any) {
  const [signup, toggle] = useState(false),
    [show, see] = useState(false),
    [message, note] = useState("");
  return (
    <div className="login">
      <header>
        <Brand />
        <div className="row">
          <strong className="furb">FURB</strong>
          {theme}
        </div>
      </header>
      <main>
        <div className="intro">
          <div className="kicker">
            <i />
            Laboratório virtual
          </div>
          <h1>
            Redes de
            <br />
            <em>Computadores</em>
          </h1>
          <p>
            Simule conexões, explore protocolos e acompanhe
            <br className="wide" /> o caminho dos dados pela rede.
          </p>
          <Art />
        </div>
        <section className="auth">
          <div className="tile">
            <GraduationCap />
          </div>
          <h2>{signup ? "Criar conta" : "Bem-vindo de volta"}</h2>
          <p>
            {signup
              ? "Use o código fornecido pelo professor."
              : "Entre para acessar seus laboratórios."}
          </p>
          {message && <div className="call">{message}</div>}
          <Form
            key={String(signup)}
            button={signup ? "Cadastrar" : "Entrar"}
            submit={async (data) => {
              if (signup) {
                await api("signup", data);
                toggle(false);
                note("Conta criada. Entre com sua matrícula.");
              } else {
                await api("login", data);
                await refresh();
              }
            }}
          >
            {signup ? (
              <>
                <Fields />
                <label>
                  Código da turma
                  <input name="code" required />
                </label>
              </>
            ) : (
              <>
                <label>
                  E-mail ou matrícula
                  <div className="input">
                    <UserRound />
                    <input
                      name="login"
                      maxLength={200}
                      autoComplete="username"
                      placeholder="Digite seu e-mail ou matrícula"
                      required
                    />
                  </div>
                </label>
                <label>
                  Senha
                  <div className="input">
                    <LockKeyhole />
                    <input
                      name="password"
                      autoComplete="current-password"
                      type={show ? "text" : "password"}
                      placeholder="Digite sua senha"
                      required
                    />
                    <button
                      type="button"
                      aria-label="Exibir ou ocultar senha"
                      onClick={() => see(!show)}
                    >
                      {show ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                </label>
              </>
            )}
          </Form>
          <div className="switch">
            {signup ? "Já tem uma conta?" : "Primeiro acesso?"}{" "}
            <button
              onClick={() => {
                toggle(!signup);
                note("");
              }}
            >
              {signup ? "Entrar" : "Criar conta"}
            </button>
          </div>
        </section>
      </main>
      <footer>
        <span>FURB · Universidade Regional de Blumenau</span>
        <span>Prof. Hélio Ricardo Naumann</span>
      </footer>
    </div>
  );
}
function Attempt({ i, r, p, refresh, g, staff, go, remember }: any) {
  const [free, explore] = useState(false);
  const [x, update] = useState(() => state(i, r?.data)),
    [status, save] = useState(""),
    [busy, wait] = useState(false),
    [clock, tick] = useState(Date.now());
  const pending = useRef(Promise.resolve()),
    current = useRef(x);
  const body = { gid: g?.id, id: r?.id, lab: i };
  const live = g?.rules[i] ?? p;
  const unavailable =
    !staff &&
    (g?.archived ||
      !live.open ||
      (live.from && Date.parse(live.from) > clock) ||
      (live.until && Date.parse(live.until) <= clock));
  const limit =
    r && p.minutes
      ? Math.ceil((+new Date(r.start) + p.minutes * 60000 - clock) / 1000)
      : null;
  useEffect(() => {
    if (staff || (!live.from && !live.until && (!r || !p.minutes))) return;
    const id = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [staff, live.from, live.until, r?.id, p.minutes]);
  function set(patch) {
    if (busy || unavailable || (limit !== null && limit <= 0)) return;
    const data = { ...current.current, ...patch };
    current.current = data;
    update(data);
    if (r) remember(r.id, data);
    if (!r || busy) return;
    save("Salvando…");
    pending.current = pending.current.then(async () => {
      if (current.current !== data) return;
      try {
        await api("save", { ...body, data });
        if (current.current === data) save("Salvo");
      } catch (e) {
        if (current.current === data) save("Erro ao salvar. " + e.message);
      }
    });
  }
  if (free && !unavailable)
    return (
      <>
        <button onClick={() => explore(false)}>Voltar à atividade</button>
        <p>Exploração livre · sem registro ou nota</p>
        <Bench {...{ i, x, set, p }} />
      </>
    );
  if (!staff && !r)
    return (
      <section>
        <h2>{intro[i]}</h2>
        <p>
          {p.minutes ? p.minutes + " minutos" : "Sem cronômetro"} ·{" "}
          {p.limit ? p.limit + " tentativa(s)" : "Tentativas livres"} · Peso{" "}
          {p.weight}
        </p>
        {p.from && <p>Abertura em {new Date(p.from).toLocaleString()}</p>}
        {p.until && <p>Encerramento em {new Date(p.until).toLocaleString()}</p>}
        {!unavailable ? (
          <Form
            button="Iniciar tentativa"
            submit={async () => {
              await api("begin", body);
              await refresh();
            }}
          />
        ) : (
          <p>Atividade fechada.</p>
        )}
        <div className="row">
          {!unavailable && (!p.prior || i === 0) && (
            <button onClick={() => explore(true)}>Explorar sem nota</button>
          )}
          <button onClick={() => go("history")}>Ver histórico</button>
        </div>
      </section>
    );
  return (
    <>
      <div className="save">
        <span>
          {staff
            ? "Prévia do aluno · sem registro"
            : limit === null
              ? "Tentativa " + r.seq
              : Math.max(limit, 0) + " s restantes"}
        </span>
        {status}
      </div>
      <fieldset
        disabled={busy || !!unavailable || (limit !== null && limit <= 0)}
      >
        <Bench {...{ i, x, p, set }} />
      </fieldset>
      {staff ? (
        <section>
          <b>Gabarito · {p.options[p.key]}</b>
        </section>
      ) : unavailable || (limit !== null && limit <= 0) ? (
        <section>
          <p role="status">
            {unavailable
              ? "A atividade está fechada."
              : "O tempo da tentativa terminou."}{" "}
            O último rascunho salvo está no histórico.
          </p>
          <div className="row">
            <button onClick={() => go("history")}>Ver histórico</button>
            <Form button="Atualizar atividade" submit={refresh} />
          </div>
        </section>
      ) : (
        <section>
          <Form
            button="Entregar atividade"
            submit={async () => {
              wait(true);
              try {
                await pending.current;
                await api("submit", { ...body, data: current.current });
                await refresh();
                go("history");
              } finally {
                wait(false);
              }
            }}
          />
        </section>
      )}
    </>
  );
}
const pages = {
  home: "Início",
  history: "Meu progresso",
  gloss: "Glossário",
  admin: "Turmas e alunos",
  editor: "Configurar atividades",
  report: "Resultados",
  profile: "Meu perfil",
};

function App() {
  const [d, load] = useState<any>(),
    [gid, choose] = useState(""),
    [page, nav] = useState("home"),
    [dark, mode] = useState(localStorage.theme === "dark"),
    [menu, open] = useState(innerWidth > 900),
    [expanded, expand] = useState<Record<string, boolean>>({ "01": true }),
    [big, project] = useState(false),
    [issue, error] = useState("");
  async function refresh() {
    try {
      const next = await api("state");
      if (d && d.me.id !== next.me.id) return location.reload();
      load(next);
    } catch (e) {
      if (d && e.status === 401) return location.reload();
      throw e;
    }
    error("");
  }
  useEffect(() => {
    refresh().catch((e) => {
      load(null);
      if (e.message !== "Entre novamente.") error(e.message);
    });
  }, []);
  useEffect(() => {
    if (page !== "report") return;
    const id = setInterval(
      () => refresh().catch((e) => error(e.message)),
      15000,
    );
    return () => clearInterval(id);
  }, [page]);
  const theme = (
    <button
      className="square"
      aria-label="Alternar tema"
      onClick={() => {
        localStorage.theme = dark ? "light" : "dark";
        mode(!dark);
      }}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  );
  useEffect(() => {
    document.documentElement.className =
      (dark ? "dark " : "") + (big ? "big" : "");
  }, [dark, big]);
  if (d === undefined) return <div className="login">Carregando RedesLAB…</div>;
  if (!d)
    return (
      <>
        {issue && <p role="alert">{issue}</p>}
        <Auth {...{ refresh, theme }} />
      </>
    );
  const { me, groups } = d,
    staff = me.role !== "Aluno",
    g = groups.find((a) => a.id === gid) || groups[0],
    runs = d.runs.filter((r) => r.gid === g?.id);
  function go(key) {
    nav(key);
    if (innerWidth <= 900) open(false);
    scrollTo(0, 0);
  }
  const link = (key, Icon, title = pages[key]) => (
    <button
      key={key}
      className={page === key ? "active" : ""}
      onClick={() => go(key)}
    >
      <Icon />
      {title}
    </button>
  );
  const i = Number(page),
    r = runs.find((a) => a.lab === i && !a.end && !a.expired),
    p = r?.policy || g?.rules[i] || d.defaults?.[i];
  const done = new Set(runs.filter((a) => a.end).map((a) => a.lab)).size;
  const props = { d, staff, g, runs, refresh, choose, go };
  return (
    <div className={"app " + (menu ? "opened" : "")}>
      {menu && (
        <>
          <div className="shade" onClick={() => open(false)} />
          <aside>
            <Brand />
            <nav>
              {link("home", Home)}
              {!staff && link("history", ChartColumn)}
              {link("gloss", BookOpen)}
              {staff && (
                <>
                  <small>Professor</small>
                  {link("admin", Users)}
                  {link("editor", Settings2)}
                  {link("report", ChartColumn)}
                </>
              )}
              <small>Laboratórios</small>
              {lessons.map(({ number, short, start, end }) => (
                <React.Fragment key={number}>
                  <button
                    aria-expanded={!!expanded[number]}
                    onClick={() =>
                      expand({ ...expanded, [number]: !expanded[number] })
                    }
                  >
                    <b>{number}</b> {short}{" "}
                    {expanded[number] ? <ChevronDown /> : <ChevronRight />}
                  </button>
                  {expanded[number] && (
                    <div className="sub">
                      {titles
                        .slice(start, end)
                        .map((a, j) =>
                          link(String(start + j), icons[start + j], a),
                        )}
                    </div>
                  )}
                </React.Fragment>
              ))}
            </nav>
            <div className="bottom">
              {link("profile", UserRound, me.name)}
              <button
                onClick={async () => {
                  await api("logout");
                  location.reload();
                }}
              >
                <LogOut />
                Sair
              </button>
            </div>
          </aside>
        </>
      )}
      <div className="workspace">
        <header>
          <button
            className="square"
            aria-label="Menu"
            onClick={() => open(!menu)}
          >
            {menu ? <PanelLeft /> : <Menu />}
          </button>
          <strong className="wide">FURB · Redes de Computadores</strong>
          <div className="row">
            {groups.length > 0 && (
              <select
                aria-label="Turma"
                value={g.id}
                onChange={(e) => {
                  choose(e.target.value);
                  go("home");
                }}
              >
                {groups.map((a) => (
                  <option value={a.id} key={a.id}>
                    {a.name}
                    {a.archived ? " (arquivada)" : ""}
                  </option>
                ))}
              </select>
            )}
            <button
              className="square"
              title="Modo apresentação"
              onClick={() => {
                open(big && innerWidth > 900);
                project(!big);
              }}
            >
              <Monitor />
            </button>
            {theme}
          </div>
        </header>
        <motion.main
          key={page + g?.id}
          initial={{ opacity: 0.2, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {issue && <p role="alert">{issue}</p>}
          {page === "home" ? (
            <>
              <section className="hero">
                <div>
                  <span className="tag">{me.role} · FURB</span>
                  <h1>Olá, {me.name.split(" ")[0]}!</h1>
                  <p>
                    {staff
                      ? "Organize sua turma e explore os laboratórios."
                      : g
                        ? "Continue seus experimentos de redes."
                        : "Aguarde a matrícula em uma turma."}
                  </p>
                  {staff ? (
                    <button className="primary" onClick={() => go("admin")}>
                      <School />
                      {g ? "Gerenciar turma" : "Criar primeira turma"}
                    </button>
                  ) : (
                    <>
                      <b>
                        {done} de {titles.length} atividades entregues
                      </b>
                      <progress value={done} max={titles.length} />
                    </>
                  )}
                </div>
                <Art />
              </section>
              {lessons.map(({ number, name, start, end, unit }) => (
                <React.Fragment key={number}>
                  <div className="kicker">
                    Unidade {unit} · Aula {number}
                  </div>
                  <h2>{name}</h2>
                  {!staff && (
                    <small>
                      {
                        new Set(
                          runs
                            .filter(
                              (r) => r.end && r.lab >= start && r.lab < end,
                            )
                            .map((r) => r.lab),
                        ).size
                      }{" "}
                      de {end - start} entregues nesta aula
                    </small>
                  )}
                  <div className="cards">
                    {titles.map((name, k) => {
                      if (k < start || k >= end) return null;
                      const Icon = icons[k];
                      return (
                        <button
                          key={name}
                          onClick={() => {
                            expand({ ...expanded, [number]: true });
                            go(String(k));
                          }}
                        >
                          <div className="row">
                            <span className="tile">
                              <Icon />
                            </span>
                            <small>{labNumber(k)}</small>
                          </div>
                          <h3>{name}</h3>
                          <p>{intro[k]}</p>
                          <b>
                            {staff
                              ? "Explorar"
                              : runs.some(
                                    (a) => a.lab === k && !a.end && !a.expired,
                                  )
                                ? "Continuar"
                                : runs.some((a) => a.lab === k && a.end)
                                  ? "Revisitar"
                                  : "Acessar"}{" "}
                            <ArrowRight />
                          </b>
                        </button>
                      );
                    })}
                  </div>
                </React.Fragment>
              ))}
            </>
          ) : (
            <>
              <div className="kicker">
                {isNaN(i)
                  ? me.role
                  : "Aula " +
                    lessons.find((l) => i >= l.start && i < l.end)?.number +
                    " · Laboratório " +
                    labNumber(i)}
              </div>
              <h1>{pages[page] || titles[i]}</h1>
              {page === "admin" ? (
                <Admin {...props} />
              ) : page === "profile" ? (
                <section>
                  <h2>{me.name}</h2>
                  <p>
                    {me.email} · {me.reg}
                  </p>
                  <Form
                    button="Alterar senha"
                    submit={async (a) => {
                      await api("password", a);
                      alert("Senha atualizada.");
                    }}
                  >
                    <label>
                      Senha atual
                      <input type="password" name="current" required />
                    </label>
                    <label>
                      Nova senha
                      <input
                        name="password"
                        type="password"
                        required
                        minLength={10}
                      />
                    </label>
                  </Form>
                </section>
              ) : page === "gloss" ? (
                <Gloss />
              ) : !g && (isNaN(i) || !staff) ? (
                <section>
                  É preciso ter uma turma para acessar esta área.
                </section>
              ) : page === "editor" ? (
                <Editor {...props} />
              ) : ["report", "history"].includes(page) ? (
                <Records {...props} />
              ) : (
                <Attempt
                  remember={(id, data) =>
                    load((old) => ({
                      ...old,
                      runs: old.runs.map((a) =>
                        a.id === id ? { ...a, data } : a,
                      ),
                    }))
                  }
                  key={r?.id || "start"}
                  {...{ i, r, p, refresh, g, staff, go }}
                />
              )}
            </>
          )}
          <footer>
            FURB · Redes de Computadores · Prof.{" "}
            {g?.teacher.name || "Hélio Ricardo Naumann"}
          </footer>
        </motion.main>
      </div>
    </div>
  );
}
function Gloss() {
  return (
    <section>
      {Object.entries({
        "PAN, LAN, WLAN, MAN e WAN":
          "Rede pessoal, local, local sem fio, metropolitana e de longa distância, respectivamente.",
        "Hardware e software":
          "Placas e cabos transportam sinais. Drivers e pilhas de protocolos controlam o envio e a recepção.",
        Firewall: "Aplica políticas de tráfego entre dispositivos ou redes.",
        "Hertz, baud e bit/s":
          "Hertz mede ciclos por segundo. Baud mede símbolos por segundo. Uma modulação com quatro símbolos pode representar dois bits por símbolo.",
        "Modulação e multiplexação":
          "A modulação codifica dados na portadora. A multiplexação reúne sinais para compartilhar o meio.",
        "SNR e decibéis":
          "Para potências na mesma unidade, a relação sinal-ruído em dB vale 10 log₁₀(S/N).",
        "Ethernet e FCS":
          "O quadro Ethernet transporta dados no enlace. O Frame Check Sequence usa CRC-32 para detectar alterações nos bits.",
        "Flooding e broadcast":
          "Flooding é uma decisão de encaminhamento para várias portas. Um quadro de broadcast tem como destino todos os participantes do domínio local.",
        "VLAN e trunk":
          "Uma VLAN separa domínios de broadcast. Um trunk pode transportar várias VLANs entre switches usando 802.1Q.",
        "STP e RSTP":
          "Protocolos que calculam uma árvore sem ciclos para a comutação em camada 2. RSTP acelera a convergência.",
        "SSID, BSSID e ESS":
          "O SSID nomeia a rede. O BSSID identifica um BSS. Em um ESS, vários BSS interligados podem oferecer continuidade entre áreas.",
        "Infraestrutura e ad hoc":
          "Em infraestrutura as estações se associam ao ponto de acesso. Em uma rede ad hoc podem comunicar-se diretamente.",
        "WPA2 e WPA3":
          "As duas gerações protegem redes sem fio. No modo pessoal, WPA3 introduz SAE para autenticação por senha.",
        "Bluetooth e IoT":
          "Bluetooth Low Energy conecta sensores e periféricos de baixo consumo. A escolha para IoT depende de energia, alcance e volume de dados.",
        "CIDR e VLSM":
          "CIDR expressa o tamanho do prefixo sem depender das classes de endereço. VLSM permite alocar blocos de tamanhos distintos.",
        "MTU e ICMP":
          "A MTU define o maior pacote IP transportado pelo enlace. ICMP e ICMPv6 comunicam erros e auxiliam no diagnóstico.",
        "ARP e NDP":
          "ARP resolve endereços IPv4 no enlace. NDP descobre vizinhos e roteadores e resolve endereços IPv6 por ICMPv6.",
        "DHCP e SLAAC":
          "DHCP fornece configuração por concessão. SLAAC usa os prefixos anunciados pelo roteador para formar endereços IPv6.",
        "Gateway e próximo salto":
          "O gateway padrão recebe pacotes sem rota mais específica na estação. Cada roteador decide o próximo salto com sua própria tabela.",
        "RIP e OSPF":
          "O RIP troca distâncias com vizinhos. O OSPF distribui o estado dos enlaces e calcula uma árvore de caminhos mínimos.",
        "AS e BGP":
          "Um sistema autônomo reúne redes sob uma política de roteamento. O BGP anuncia prefixos e atributos entre sistemas autônomos.",
        "NAT, PAT e CGNAT":
          "NAT traduz endereços. PAT também traduz portas. CGNAT realiza a tradução na rede da operadora para atender vários assinantes.",
        "MSS e ACK":
          "MSS limita os bytes de dados de cada segmento TCP. ACK informa o próximo byte esperado.",
        "cwnd e rwnd":
          "Janelas de congestionamento do emissor e de recepção anunciada pelo destinatário.",
        QUIC: "Protocolo de transporte sobre UDP com fluxos independentes e proteção integrada por TLS.",
        "DNS e TTL":
          "O DNS associa nomes a registros. O TTL limita o tempo de reutilização da resposta em cache.",
        CDN: "Rede de servidores distribuídos que aproxima o conteúdo do usuário.",
        HTTP: "Protocolo de aplicação usado para trocar requisições e respostas entre clientes e servidores.",
        "SNMP e MIB":
          "O gerente consulta agentes por SNMP. A MIB organiza objetos identificados por OIDs.",
        "QoS e DSCP":
          "Políticas de qualidade de serviço diferenciam classes de tráfego. O DSCP sinaliza o tratamento pretendido.",
        "PKI e TLS":
          "A infraestrutura de chaves públicas permite validar certificados. TLS protege a comunicação.",
        "DMZ e NAC":
          "A DMZ separa serviços expostos. O controle de acesso à rede aplica políticas de admissão de dispositivos.",
        "ISO e IEEE":
          "A ISO publicou o modelo OSI. A família IEEE 802 inclui Ethernet e Wi-Fi.",
        "IETF, IANA e ICANN":
          "A IETF desenvolve padrões da Internet. As funções IANA coordenam registros técnicos, endereços e a zona raiz do DNS no âmbito da ICANN.",
        PDU: "Unidade de dados de um protocolo. Pode ser um segmento, um pacote ou um quadro, conforme a camada.",
        "TCP e UDP":
          "TCP oferece fluxo confiável de bytes. UDP envia datagramas sem garantia de entrega ou ordem.",
        "Latência e jitter":
          "Tempo de entrega e variação do atraso, respectivamente.",
      }).map(([k, v]) => (
        <details key={k}>
          <summary>{k}</summary>
          <p>{v}</p>
        </details>
      ))}
    </section>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
