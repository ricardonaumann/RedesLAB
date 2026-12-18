import {
  ArrowLeftRight,
  CopyCheck,
  PanelsTopLeft,
  ChartLine,
  Layers,
  Network,
  Terminal,
} from "lucide-react";
export const transportLabs = [
  {
    title: "Handshake e encerramento TCP",
    icon: ArrowLeftRight,
    intro: "Acompanhe uma conexão TCP desde o primeiro SYN até o fechamento.",
    theory:
      "O cabeçalho TCP inclui portas, sequência, reconhecimento, flags, janela e checksum. SYN e FIN consomem uma posição na sequência. ACK sem dados não avança o contador. Compare o fechamento em dois sentidos com o aborto por RST.",
    task: (t: number) =>
      "Use sequências iniciais 1000 e 5000. Envie " +
      100 * t +
      " bytes, conclua o fechamento com FIN e informe o ACK dos dados no evento 5.",
    hint: "Some o SYN e os bytes recebidos à sequência inicial do cliente.",
    refs: [9293],
    initial: {
      client: 1000,
      server: 5000,
      bytes: 200,
      reset: false,
      step: 0,
      answer: "",
    },
  },
  {
    title: "Transferência confiável TCP",
    icon: CopyCheck,
    intro:
      "Observe a diferença entre receber segmentos e entregar bytes em ordem.",
    theory:
      "MSS é o tamanho máximo dos dados em um segmento TCP. Aqui cada segmento leva um MSS. O receptor armazena os que chegam fora de ordem e confirma o prefixo contínuo. Para isolar o efeito do temporizador, esta bancada desativa a retransmissão rápida.",
    task: (t: number) =>
      "Use MSS de 100 bytes. Perca o segmento " +
      t +
      ", avance até a retransmissão e informe o SEQ do segmento reenviado.",
    hint: "O primeiro byte tem sequência relativa 1. Cada segmento ocupa um intervalo de MSS bytes.",
    refs: [9293, 6298],
    initial: { mss: 100, issue: 0, at: 2, step: 0, answer: "" },
  },
  {
    title: "Janela deslizante",
    icon: PanelsTopLeft,
    intro:
      "Coordene emissor, receptor e aplicação para evitar o transbordamento do buffer.",
    theory:
      "O emissor respeita o menor valor entre a janela de congestionamento e a janela anunciada pelo receptor. Aqui os segmentos chegam imediatamente. A leitura libera espaço local, mas é preciso anunciar a nova janela ao emissor.",
    task: (t: number) =>
      "Use buffer de " +
      t +
      " MSS e limite de envio de 8 MSS. Anuncie janela zero e depois reabra a janela com espaço para enviar.",
    hint: "Encha o buffer, envie ACK, leia um segmento e atualize o anúncio com outro ACK.",
    refs: [9293, 5681],
    initial: { capacity: 3, limit: 8, actions: [] },
  },
  {
    title: "Congestionamento TCP",
    icon: ChartLine,
    intro:
      "Compare o efeito de um timeout e de três ACKs duplicados no TCP Reno.",
    theory:
      "Neste Reno simplificado, cwnd começa em 1 MSS, dobra por rodada até ssthresh e depois cresce 1 MSS por rodada. Com a janela cheia, a perda reduz o limiar à metade inteira, com mínimo de 2. Três ACKs duplicados acionam Fast Retransmit e Fast Recovery. CUBIC usa crescimento cúbico e BBR estima largura de banda e RTT mínimo. O gráfico representa apenas Reno.",
    task: (t: number) =>
      "Defina limiar inicial 8 e três ACKs duplicados na rodada " +
      (t + 3) +
      ". Informe o novo ssthresh em MSS.",
    hint: "Leia a janela anterior à perda. Durante a recuperação, cwnd inclui três MSS temporários.",
    refs: [5681, 9438],
    initial: { threshold: 8, mode: 0, loss: 6, answer: "" },
  },
  {
    title: "TCP, UDP e QUIC",
    icon: Layers,
    intro:
      "Submeta dois fluxos à mesma perda nos três protocolos e compare o que chega à aplicação.",
    theory:
      "TCP ordena um único fluxo de bytes. UDP traz portas, comprimento e checksum em 8 bytes de cabeçalho e não retransmite por conta própria. QUIC usa UDP, integra TLS e ordena cada fluxo separadamente. Identificadores de conexão permitem migração de caminho. Aqui as sessões já estão estabelecidas e cada bloco cabe em um pacote.",
    task: (t: number) =>
      "Ajuste RTT de 80 ms, intervalo de 10 ms e perda do bloco " +
      t +
      ". Vá até a primeira passagem e informe quantos blocos o QUIC entregou até aquele instante.",
    hint: "O fluxo sem perda continua entregando. No fluxo afetado conte apenas os blocos anteriores à lacuna.",
    refs: [768, 9293, 9000, 9001, 9002],
    initial: { rtt: 80, spacing: 10, loss: 3, time: 140, answer: "" },
  },
  {
    title: "Portas e sockets",
    icon: Network,
    intro: "Separe conversas que usam o mesmo endereço de servidor.",
    theory:
      "O transporte multiplexa aplicações. Neste exemplo, protocolo, IPs e portas de origem e destino identificam cada conversa. TCP e UDP têm espaços de portas separados. As faixas são sistema (0–1023), usuário (1024–49151) e dinâmica (49152–65535). A porta zero é reservada.",
    task: (t: number) =>
      "Abra Web TCP 443 nas portas locais 50001 até " +
      (50000 + t) +
      ". Adicione QUIC UDP 443 na porta 50001 e selecione essa conversa para a resposta.",
    hint: "Mantenha os IPs fixos. A porta local pode se repetir em outro protocolo.",
    refs: [6335, 9293, 768],
    initial: { service: 0, port: 50001, connections: [], reply: 0 },
  },
  {
    title: "Programação de sockets",
    icon: Terminal,
    intro:
      "Construa um programa de eco TCP escolhendo as chamadas do cliente e do servidor.",
    theory:
      "O servidor associa a porta com bind e aguarda com listen. accept devolve um socket conectado, distinto do socket de escuta. TCP transporta bytes. Nesta simulação send e recv representam rotinas que transferem a mensagem completa, mesmo quando seriam necessárias várias chamadas.",
    task: (t: number) =>
      "Configure a escuta e o destino na porta " +
      (8000 + t) +
      ". Envie Rede" +
      t +
      ", receba o eco e feche os dois lados.",
    hint: "Prepare primeiro a escuta. O cliente pode enviar após connect. Para ler, o servidor precisa aceitar a conexão.",
    refs: [9293],
    initial: { server: 8000, client: 8000, message: "Rede", history: [] },
  },
];
