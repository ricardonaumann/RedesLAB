// Modelos determinísticos da camada de transporte. Nenhuma operação usa a rede.
export const indices = (n: number) => Array.from({ length: n }, (_, i) => i);
export function handshake(
  client: number,
  server: number,
  bytes: number,
  reset: boolean,
) {
  const c = client + 1,
    s = server + 1,
    end = c + bytes;
  const send = (
    back: boolean,
    flags: string,
    seq: number,
    ack: number | null,
    size: number,
    left: string,
    right: string,
    description: string,
  ) => ({ back, flags, seq, ack, size, left, right, description });
  const events = [
    send(
      false,
      "SYN",
      client,
      null,
      0,
      "SYN-SENT",
      "SYN-RECEIVED",
      "O cliente inicia a conexão. O servidor recebeu o SYN.",
    ),
    send(
      true,
      "SYN, ACK",
      server,
      c,
      0,
      "ESTABLISHED",
      "SYN-RECEIVED",
      "O cliente recebe o SYN do servidor e reconhece seu número inicial.",
    ),
    send(
      false,
      "ACK",
      c,
      s,
      0,
      "ESTABLISHED",
      "ESTABLISHED",
      "O servidor recebe a confirmação. A conexão está estabelecida.",
    ),
    send(
      false,
      "PSH, ACK",
      c,
      s,
      bytes,
      "ESTABLISHED",
      "ESTABLISHED",
      "O cliente envia " + bytes + " bytes, a partir da sequência " + c + ".",
    ),
    send(
      true,
      "ACK",
      s,
      end,
      0,
      "ESTABLISHED",
      "ESTABLISHED",
      "O ACK cumulativo informa o próximo byte esperado pelo servidor.",
    ),
  ];
  if (reset)
    return [
      ...events,
      send(
        false,
        "RST",
        end,
        null,
        0,
        "CLOSED",
        "CLOSED",
        "Interrupção pelo cliente. A bancada considera um RST válido em sequência.",
      ),
    ];
  return [
    ...events,
    send(
      false,
      "FIN, ACK",
      end,
      s,
      0,
      "FIN-WAIT-1",
      "CLOSE-WAIT",
      "O cliente encerra o sentido de envio. O FIN consome uma posição.",
    ),
    send(
      true,
      "ACK",
      s,
      end + 1,
      0,
      "FIN-WAIT-2",
      "CLOSE-WAIT",
      "O servidor confirma o FIN e ainda pode transmitir.",
    ),
    send(
      true,
      "FIN, ACK",
      s,
      end + 1,
      0,
      "TIME-WAIT",
      "LAST-ACK",
      "O servidor encerra seu envio. O cliente recebe o FIN e gera a confirmação final.",
    ),
    send(
      false,
      "ACK",
      end + 1,
      s + 1,
      0,
      "TIME-WAIT",
      "CLOSED",
      "O servidor recebe o ACK final. O cliente aguarda 2 MSL antes de fechar.",
    ),
  ];
}
export function reliable(mss: number, issue: number, at: number) {
  const seen = new Set<number>();
  let contiguous = 0;
  const events: {
    id: number;
    kind: string;
    ack: number;
    seen: number[];
    delivered: number;
    seq: number;
  }[] = [];
  function record(id: number, kind: string, arrived = true) {
    if (arrived) seen.add(id);
    while (seen.has(contiguous + 1)) contiguous++;
    events.push({
      id,
      kind,
      ack: 1 + contiguous * mss,
      seen: [...seen],
      delivered: contiguous,
      seq: 1 + (id - 1) * mss,
    });
  }
  for (let id = 1; id <= 8; id++) {
    if (id === at && issue === 1) record(id, "Perda", false);
    else if (id === at && issue === 2) record(id, "Atrasado", false);
    else record(id, "Recebido");
    if (id === at && issue === 3) record(id, "Duplicado");
    if (issue === 2 && id === Math.min(at + 2, 8) && id >= at)
      record(at, "Chegada tardia");
  }
  if (issue === 1) record(at, "Retransmissão por timeout");
  return events;
}
// Um segmento por comando, recepção imediata e ACK cumulativo explícito.
export function flow(capacity: number, limit: number, actions: number[]) {
  let sent = 0,
    acked = 0,
    read = 0,
    advertised = capacity,
    stopped = false,
    reopened = false;
  const free = () => Math.min(limit, advertised) - (sent - acked);
  for (const a of actions) {
    if (a === 0 && free() > 0 && sent < 16) sent++;
    else if (a === 1) {
      acked = sent;
      advertised = capacity - (sent - read);
      if (!advertised) stopped = true;
      else if (stopped) reopened = true;
    } else if (a === 2 && read < sent) read++;
    else return null;
  }
  return {
    sent,
    acked,
    read,
    advertised,
    stopped,
    reopened,
    available: Math.max(0, Math.min(16 - sent, free())),
    used: sent - read,
  };
}
// Reno didático em MSS, uma amostra por rodada e uma amostra extra na recuperação.
export function reno(threshold: number, loss: number, mode: number) {
  let cwnd = 1,
    ss = threshold;
  const samples = [{ round: 0, cwnd, ss, phase: "Início" }];
  for (let round = 1; round <= 14; round++) {
    let phase = "";
    if (round === loss && mode !== 0) {
      ss = Math.max(2, Math.floor(cwnd / 2));
      if (mode === 1) {
        cwnd = 1;
        phase = "Timeout";
      } else {
        cwnd = ss + 3;
        samples.push({
          round,
          cwnd,
          ss,
          phase: "Fast Retransmit · Fast Recovery",
        });
        cwnd = ss;
        phase = "ACK de recuperação";
      }
    } else if (cwnd < ss) {
      cwnd = Math.min(ss, 2 * cwnd);
      phase = "Slow Start";
    } else {
      cwnd++;
      phase = "Congestion Avoidance";
    }
    samples.push({ round, cwnd, ss, phase });
  }
  return samples;
}
export const protocols = ["TCP", "UDP", "QUIC"];
export const stream = (i: number) => (i % 2 ? "B" : "A");
export function compare(rtt: number, spacing: number, loss: number) {
  // Sessões estabelecidas. O enlace serializa um bloco a cada intervalo.
  const arrivals = indices(10).map((i) => rtt / 2 + (i + 1) * spacing);
  const firstPass = arrivals[9];
  const repair = loss
    ? Math.max(firstPass, arrivals[loss - 1] + rtt) + spacing
    : firstPass;
  const rows = protocols.map((name, protocol) => {
    const received = arrivals.map((a, i) =>
      i + 1 === loss ? (protocol === 1 ? Infinity : repair) : a,
    );
    const delivered = received.map((time, i) => {
      if (protocol === 1) return time;
      return Math.max(
        ...received
          .slice(0, i + 1)
          .filter((_, j) => protocol === 0 || stream(j) === stream(i)),
      );
    });
    return { name, received, delivered };
  });
  return { rows, firstPass, repair };
}
export function portKind(n: number) {
  return n < 1024
    ? "Sistema"
    : n < 49152
      ? "Usuário / registrada"
      : "Dinâmica / privada";
}
export const services = ["Web · TCP 443", "DNS · UDP 53", "QUIC · UDP 443"];
export const endpoints = [
  ["TCP", 443],
  ["UDP", 53],
  ["UDP", 443],
] as const;
export function socketKey([service, port]: number[]) {
  const [proto, dest] = endpoints[service];
  return proto + " 192.0.2.10:" + port + " → 198.51.100.20:" + dest;
}
export const calls = [
  "socket S",
  "bind",
  "listen",
  "socket C",
  "connect",
  "accept",
  "send C",
  "recv S",
  "send S",
  "recv C",
  "close C",
  "close S",
];
export const explanations = [
  "Cria o socket do servidor.",
  "Associa o endereço e a porta local.",
  "Habilita a fila de conexões pendentes.",
  "Cria o socket do cliente.",
  "Conclui o handshake e deixa uma conexão pendente.",
  "Obtém um novo socket conectado no servidor.",
  "Envia os bytes da mensagem.",
  "Lê a mensagem no servidor.",
  "Devolve os mesmos bytes ao cliente.",
  "Lê a resposta e confere o eco.",
  "Fecha o socket do cliente.",
  "Fecha a conexão aceita e o socket de escuta.",
];
const dependencies = [
  [],
  [0],
  [1],
  [],
  [2, 3],
  [4],
  [4],
  [5, 6],
  [7],
  [8],
  [9],
  [10],
];
export function program(history: number[]) {
  const done = new Set<number>();
  for (const call of history) {
    if (
      !dependencies[call] ||
      done.has(call) ||
      !dependencies[call].every((v) => done.has(v))
    )
      return null;
    done.add(call);
  }
  return {
    done,
    available: dependencies.map(
      (d, i) => !done.has(i) && d.every((j) => done.has(j)),
    ),
    finished: done.size === calls.length,
  };
}
