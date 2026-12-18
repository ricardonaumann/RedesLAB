import {
  Globe,
  BookOpen,
  Send,
  ChartGantt,
  Cloud,
  Scale,
  Braces,
} from "lucide-react";
import { zone } from "../server/web";
export const webLabs = [
  {
    title: "Resolução DNS",
    icon: Globe,
    intro:
      "Siga a consulta do navegador e descubra quando o resolvedor pode responder sozinho.",
    theory:
      "O cliente pede a resolução recursiva. O resolvedor faz consultas iterativas e segue as delegações da raiz e do domínio de topo até a zona autoritativa. Esta bancada guarda apenas a resposta A e usa nomes fictícios. DNSSEC permite validar a origem e a integridade dos dados assinados. DoH e DoT protegem o transporte da consulta por HTTPS ou TLS.",
    task: (t: number) =>
      "Use www.redes.test e TTL de " +
      10 * t +
      " s. Complete uma consulta, repita com o cache válido e consulte novamente após a expiração. Quantas consultas o resolvedor enviou a outros servidores no total?",
    hint: "Cada busca sem cache consulta raiz, TLD e autoritativo. Não conte a solicitação do cliente nem as respostas.",
    refs: [1034, 1035, 4033, 7858, 8484],
    initial: { site: 0, ttl: 30, actions: [], answer: "" },
  },
  {
    title: "Registros DNS",
    icon: BookOpen,
    intro:
      "Repare a zona redes.test e confira o caminho do nome até o endereço.",
    theory:
      "A e AAAA associam nomes a endereços. CNAME cria um alias, MX aponta para o correio e TXT guarda texto. NS indica a autoridade, SOA registra dados administrativos e PTR resolve um endereço no sentido inverso. O ponto final indica um nome absoluto. Aqui @ representa a raiz da zona.",
    task: (t: number) =>
      "Configure app com 192.0.2." +
      t +
      " e 2001:db8::" +
      t +
      ". Faça www apontar para app.redes.test. Use MX 10 mail.redes.test. e TXT turma=" +
      t +
      ". Preserve NS, SOA e PTR e valide os registros.",
    hint: "Use os nomes completos com ponto final, prioridade antes do destino MX e texto sem aspas no TXT.",
    refs: [1034, 1035, 3596],
    initial: {
      values: [
        "192.0.2.99",
        "2001:db8::99",
        "antigo.redes.test.",
        "20 antigo.redes.test.",
        "turma=0",
        ...zone(2).slice(5),
      ],
      tested: false,
    },
  },
  {
    title: "Comunicação HTTP",
    icon: Send,
    intro:
      "Monte os dois lados de uma troca HTTP e confira a resposta do servidor.",
    theory:
      "Uma URL é uma URI que localiza um recurso. No HTTP/1.1, a linha inicial identifica método e caminho ou status. Cabeçalhos descrevem o conteúdo. Cookies podem identificar uma sessão entre requisições. HTTPS usa TLS. WebSocket permite comunicação bidirecional persistente após a abertura do canal.",
    task: (t: number) =>
      'Crie uma turma com POST /turmas em api.redes.test. Escolha JSON e envie {"nome":"Redes' +
      t +
      '"}. Monte a resposta de criação com o mesmo JSON e confira a troca.',
    hint: "Use 201 Created. GET consulta a coleção. Um caminho inexistente retorna 404 neste cenário.",
    refs: [9110, 9112, 6455, 6265],
    initial: {
      method: 0,
      path: "/turmas",
      host: "api.redes.test",
      type: 0,
      body: "",
      status: 0,
      response: "",
      checked: false,
    },
  },
  {
    title: "HTTP/1.1, HTTP/2 e HTTP/3",
    icon: ChartGantt,
    intro: "Compare o carregamento dos mesmos objetos sob uma perda de pacote.",
    theory:
      "O HTTP/1.0 normalmente abria novas conexões. Aqui HTTP/1.1 reutiliza conexões TCP sem pipelining. HTTP/2 multiplexa fluxos no mesmo TCP. HTTP/3 usa fluxos QUIC independentes. A bancada isola a ordenação em conexões abertas, com um pacote por recurso e reparo após um RTT adicional.",
    task: (t: number) =>
      "Use 10 recursos, RTT de 80 ms e duas conexões HTTP/1.1. Perca o pacote do recurso " +
      t +
      ". Quantos recursos HTTP/2 ficam disponíveis até 125 ms, inclusive?",
    hint: "Os recursos anteriores à lacuna podem ser utilizados. Observe a faixa de espera dos seguintes.",
    refs: [9112, 9113, 9114, 9000],
    initial: { count: 10, rtt: 80, lanes: 2, loss: 0, answer: "" },
  },
  {
    title: "CDN e cache Web",
    icon: Cloud,
    intro:
      "Acompanhe uma imagem do servidor de origem até três pontos de presença.",
    theory:
      "Uma CDN pode servir uma cópia local enquanto ela está fresca. Cada borda mantém seu próprio cache. Aqui uma falha acrescenta 100 ms para buscar o objeto na origem. O relógio do cache só avança por comando. Um proxy atende clientes e um proxy reverso representa servidores.",
    task: (t: number) =>
      "Use TTL de " +
      10 * t +
      " s. Solicite duas vezes em Blumenau e uma em São Paulo. Espere o cache de Blumenau expirar e solicite lá novamente. Quantos acessos chegaram à origem?",
    hint: "A primeira cópia de cada cidade vem da origem. Um acerto não reinicia o TTL.",
    refs: [9110, 9111],
    initial: { ttl: 20, actions: [], answer: "" },
  },
  {
    title: "Balanceamento de carga",
    icon: Scale,
    intro:
      "Distribua conexões e observe como o tempo de serviço muda a escolha do servidor.",
    theory:
      "Em uma arquitetura cliente-servidor, o balanceador encaminha pedidos aos servidores disponíveis. Em redes ponto a ponto, cada participante pode oferecer e consumir recursos. Round Robin alterna destinos. Com pesos 2, 1 e 1, A aparece duas vezes por ciclo. Menos conexões escolhe o servidor com menos conexões ativas e desempata pela ordem alfabética.",
    task: (t: number) =>
      "Com todos os servidores disponíveis, selecione Menos conexões e envie " +
      2 * t +
      " requisições. Quantas foram encaminhadas ao servidor A?",
    hint: "Diferencie o total recebido das conexões ainda ativas.",
    refs: [9110],
    initial: { mode: 0, down: 0, count: 0, answer: "" },
  },
  {
    title: "APIs REST",
    icon: Braces,
    intro:
      "Crie, consulte, altere e exclua um recurso em uma API local simulada.",
    theory:
      "A API representa turmas em JSON. POST cria na coleção com o ID escolhido. GET consulta, PUT substitui e DELETE remove. Uma resposta 204 não carrega corpo. O histórico mantém a sequência da prática e nenhuma ação altera as turmas reais do RedesLAB.",
    task: (t: number) =>
      "No ID " +
      t +
      ", execute POST, GET, PUT com outro nome, DELETE e GET. Termine com 404. Use JSON com o campo nome nas duas escritas.",
    hint: 'Exemplo de corpo válido {"nome":"Redes"}. Se houver um erro, limpe a simulação e recomece.',
    refs: [9110, 8259],
    initial: { method: 0, id: 1, body: '{"nome":"Redes"}', history: [] },
  },
];
