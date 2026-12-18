import {
  Route,
  Network,
  TableProperties,
  Waypoints,
  Globe2,
  ArrowLeftRight,
  GitFork,
  RadioTower,
} from "lucide-react";
import { ripPair, routers, initialCosts, edgeName } from "../server/routes";
const graph = { cost: initialCosts, source: 0, dest: 5, step: 0, answer: "" };
export const routingLabs = [
  {
    title: "Encaminhamento IP",
    icon: Route,
    intro: "Siga um pacote e veja o quadro mudar a cada salto.",
    theory:
      "O plano de controle determina as rotas. O plano de dados usa a tabela de encaminhamento. Para um destino fora da rede local, a estação entrega o quadro ao gateway padrão. A cada roteador, o TTL diminui e o quadro é reconstruído com novos endereços MAC. Sem tradução, os IPs permanecem. A escolha considera o maior prefixo correspondente ao destino.",
    task: (t: number) =>
      "Envie para 10.20.30.150 com TTL inicial " +
      (t + 2) +
      ". Avance até a entrega e informe o TTL que chegou ao PC B.",
    hint: "A ligação do PC A ao gateway não consome TTL. Conte apenas os roteadores que encaminham o pacote.",
    refs: [1812, 4632],
    initial: { ttl: 5, dest: 0, step: 0, answer: "" },
  },
  {
    title: "Roteamento estático",
    icon: Network,
    intro: "Monte enlaces e crie rotas de ida e volta.",
    theory:
      "Redes diretamente conectadas não exigem rotas estáticas adicionais. Para outras redes, configure um próximo salto alcançável. A rota padrão /0 atende destinos sem rota mais específica. O caminho de retorno pode ser diferente do caminho de ida. Em uma rede hierárquica, acesso, distribuição e núcleo separam responsabilidades de conexão e transporte.",
    task: (t: number) =>
      "Use o cenário " +
      t +
      " e conecte R1 a R2 e R2 a R3, sem o enlace direto R1–R3. Configure as rotas e teste a comunicação entre as LANs de R1 e R3 nos dois sentidos.",
    hint: "Os roteadores das pontas podem usar uma rota padrão para R2. Em R2, indique uma rota para cada LAN das pontas.",
    refs: [1812, 4632],
    initial: {
      net: 2,
      up: [true, false, false],
      routes: [],
      node: 0,
      lan: 2,
      hop: 1,
      tested: false,
    },
  },
  {
    title: "Bellman-Ford e RIP",
    icon: TableProperties,
    intro: "Acompanhe a troca dos vetores de distância até a convergência.",
    theory:
      "No roteamento por vetor de distância, cada roteador combina seu custo até o vizinho com a distância que ele anuncia. O RIP usa saltos, com 16 indicando inalcançável. Cada rodada desta bancada usa somente os vetores da rodada anterior. O cálculo começa com distância zero até o próprio nó. Uma rodada sem melhorias confirma a convergência.",
    task: (t: number) =>
      "De " +
      routers[ripPair(t)[0]] +
      " para " +
      routers[ripPair(t)[1]] +
      ", desative apenas o enlace " +
      edgeName(t - 2) +
      ". Avance até a convergência e informe a distância em saltos.",
    hint: "Clique no enlace para desligá-lo. A primeira rodada descobre os vizinhos diretos. Observe a linha da origem e a coluna do destino.",
    refs: [2453],
    initial: { ...graph },
  },
  {
    title: "Dijkstra e OSPF",
    icon: Waypoints,
    intro: "Construa a árvore de caminhos mínimos a partir de um roteador.",
    theory:
      "Em uma área OSPF, os roteadores divulgam o estado dos enlaces e mantêm uma visão da topologia. Dijkstra seleciona o nó ainda não confirmado de menor distância conhecida e tenta melhorar as distâncias de seus vizinhos. Uma rota com mais saltos pode custar menos. O algoritmo requer custos não negativos.",
    task: (t: number) =>
      "De A para F, ajuste apenas o custo A–B para " +
      t +
      ". Use os demais custos originais, conclua as etapas e informe o custo mínimo.",
    hint: "Os custos originais são A–B 3, A–C 6, B–D 2, C–E 3, D–F 2, E–F 2, B–C 4, D–E 3 e B–E 6. Some os custos do caminho destacado.",
    refs: [2328],
    initial: { ...graph },
  },
  {
    title: "Políticas BGP",
    icon: Globe2,
    intro: "Escolha entre anúncios de diferentes sistemas autônomos.",
    theory:
      "RIP e OSPF são protocolos internos (IGP). O BGP troca informações de alcance entre sistemas autônomos (AS). Para o mesmo prefixo, políticas locais podem favorecer um caminho mais longo. Nesta simulação, o AS 64500 descarta caminhos com o próprio número, prefere o maior LOCAL_PREF e depois o menor AS_PATH.",
    task: (t: number) =>
      "Mantenha os três anúncios ativos, sem loops. Atribua LOCAL_PREF " +
      (100 + 10 * t) +
      " ao terceiro, mantendo os outros em 100. Informe o número do AS vizinho escolhido.",
    hint: "O primeiro número de cada AS_PATH é o vizinho. O anúncio vencedor pode ter mais sistemas autônomos no caminho.",
    refs: [4271, 5398],
    initial: {
      prefs: [100, 100, 100],
      enabled: [true, true, true],
      loop: [false, false, false],
      answer: "",
    },
  },
  {
    title: "NAT e PAT",
    icon: ArrowLeftRight,
    intro: "Observe a tradução na saída e o caminho de retorno.",
    theory:
      "O NAT básico associa endereços internos a externos. O PAT também traduz portas e permite que várias conexões compartilhem um endereço. No CGNAT, a operadora compartilha endereços entre assinantes. A tabela precisa preservar a associação correta para entregar cada resposta.",
    task: (t: number) =>
      "Em PAT, abra exatamente " +
      t +
      " conexões TCP, uma para cada PC de 1 a " +
      t +
      ", todas com porta de origem 5000. Selecione o retorno que chega ao PC " +
      t +
      ".",
    hint: "Mude o cliente sem alterar a porta. O roteador diferencia as conexões pelas portas externas.",
    refs: [3022, 6888],
    initial: { pat: false, host: 1, port: 5000, events: [], reply: 0 },
  },
  {
    title: "Roteamento entre VLANs",
    icon: GitFork,
    intro: "Conecte duas VLANs com subinterfaces ou um switch de camada 3.",
    theory:
      "VLANs distintas exigem encaminhamento de camada 3. No modo router-on-a-stick, o trunk transporta os quadros até subinterfaces do roteador. Em um switch multicamadas, interfaces virtuais (SVIs) atuam como gateways. Em redes virtualizadas, a mesma separação pode ser lógica. Em SDN, um controlador pode programar o plano de dados.",
    task: (t: number) =>
      "Use um roteador com trunk entre as VLANs " +
      t +
      " e 9. Configure os gateways, ative as duas subinterfaces e permita apenas essas VLANs no trunk. Teste a entrega.",
    hint: "O terceiro octeto do gateway deve coincidir com a VLAN do host nesta topologia. Verifique também as duas etiquetas permitidas.",
    refs: [1812, 7348],
    initial: {
      left: 2,
      right: 9,
      ga: 2,
      gb: 9,
      mode: 0,
      allowed: [2],
      ports: [false, false],
      routing: false,
      tested: false,
    },
  },
  {
    title: "Multicast",
    icon: RadioTower,
    intro: "Distribua dados por uma árvore de receptores inscritos.",
    theory:
      "Em multicast, o emissor envia para um endereço de grupo e a rede replica os pacotes nos pontos de ramificação necessários. IGMP em IPv4 e MLD em IPv6 informam as associações de grupo no enlace local. A árvore de distribuição entre roteadores é uma função separada.",
    task: (t: number) =>
      "Use MLD em IPv6. Inscreva somente os receptores 1 a " +
      t +
      " no grupo 1. Envie um pacote a esse grupo e informe o total de transmissões nos enlaces destacados.",
    hint: "Cada enlace ativo transporta uma cópia. Conte os enlaces dos três níveis uma única vez, mesmo que vários receptores compartilhem um trecho.",
    refs: [3376, 3810],
    initial: {
      groups: [1, 0, 2, 0, 0, 0, 0, 0],
      group: 1,
      v6: false,
      sent: false,
      answer: "",
    },
  },
];
