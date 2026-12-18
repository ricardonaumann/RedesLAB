import {
  PanelsTopLeft,
  ShieldCheck,
  Network,
  Waypoints,
  GitFork,
  Radio,
} from "lucide-react";
import { mac } from "../server/ethernet";
export const enlace = [
  {
    title: "Quadros Ethernet",
    icon: PanelsTopLeft,
    intro: "Monte um quadro e confira os bytes enviados no enlace.",
    theory:
      "A camada de enlace delimita quadros e usa endereços MAC para a entrega local. Em Ethernet II sem etiqueta, destino e origem ocupam seis bytes cada. O EtherType identifica o protocolo encapsulado. O transmissor completa dados curtos até 46 bytes e calcula o FCS sobre os campos de destino até o fim do preenchimento.",
    task: (t: number) =>
      "Monte um quadro IPv4 para " +
      mac(t - 1) +
      " com origem unicast diferente e dados não vazios. Desative a alteração em trânsito e informe o tamanho total em bytes, incluindo o FCS.",
    hint: "Conte 14 bytes de cabeçalho, no mínimo 46 de dados com preenchimento e quatro de FCS. Use a contagem UTF-8 para o texto.",
    initial: {
      src: mac(0),
      dst: mac(1),
      type: "0806",
      payload: "RedesLAB",
      tamper: false,
      answer: "",
    },
  },
  {
    title: "Detecção de erros",
    icon: ShieldCheck,
    intro: "Inverta bits e compare três verificações de integridade.",
    theory:
      "Paridade par adiciona um bit para tornar par a quantidade de uns. O checksum desta bancada complementa a soma de dois octetos com transporte circular. O CRC usa divisão polinomial módulo 2. A detecção indica inconsistência. Para corrigir o conteúdo, é preciso redundância adicional ou retransmissão.",
    task: (t: number) =>
      "Inverta o bit " +
      t +
      " e exatamente mais um bit. Procure um erro que passe pela paridade e pelo checksum, mas seja detectado pelo CRC. Identifique o detector no resultado.",
    hint: "Tente trocar bits de valores opostos que ocupem a mesma posição nos dois octetos. Use a palavra inicial se precisar.",
    initial: { bits: "0000000011111111", flips: [], answer: "" },
  },
  {
    title: "Switch Ethernet",
    icon: Network,
    intro: "Aprenda endereços MAC e siga o quadro porta a porta.",
    theory:
      "Um repetidor regenera o sinal. O hub replica o sinal em um meio compartilhado. Uma bridge ou um switch aprende a porta de entrada do MAC de origem e consulta o destino. Para unicast desconhecido, o switch envia cópias pelas demais portas da VLAN. Se o destino já estiver na porta de entrada, o switch filtra o quadro.",
    task: (t: number) =>
      "Provoque flooding por destino desconhecido. Faça o switch aprender exatamente " +
      t +
      " endereços distintos e termine com um unicast conhecido para A, saindo apenas pela porta 1.",
    hint: "Comece com A enviando para B. Alterne as origens até atingir a meta e finalize de outra porta para A. A e I compartilham o segmento da porta 1.",
    initial: { from: 0, to: 1, events: [] },
  },
  {
    title: "VLANs e trunk",
    icon: Waypoints,
    intro: "Separe duas redes lógicas em dois switches.",
    theory:
      "A VLAN limita o domínio de broadcast. Uma porta access associa quadros sem etiqueta a uma VLAN. Na bancada, o trunk leva quadros etiquetados com IEEE 802.1Q. Entre VLANs distintas é necessário um equipamento de camada 3. LACP permite agrupar enlaces físicos compatíveis em um enlace lógico.",
    task: (t: number) =>
      "Coloque A e C na VLAN " +
      t +
      " e B e D em outra VLAN comum. Configure trunk nas duas pontas, permita somente a VLAN " +
      t +
      " e teste o envio de A para C.",
    hint: "A lista permitida restringe o enlace entre switches. Cada porta de host permanece em modo access. Depois de qualquer mudança, teste novamente.",
    initial: {
      access: [2, 3, 3, 2],
      trunks: [false, false],
      allowed: [2, 3],
      from: 0,
      to: 2,
      tested: false,
    },
  },
  {
    title: "Spanning Tree",
    icon: GitFork,
    intro: "Eleja a raiz e observe como a árvore se recompõe.",
    theory:
      "Caminhos redundantes podem gerar loops e tempestades de broadcast. O STP mantém uma árvore ativa por instância. A menor identificação de bridge vence. Cada switch não raiz escolhe uma porta de menor custo até a raiz. Cada segmento tem uma porta designada. O RSTP acelera a reconvergência usando papéis como porta alternativa.",
    task: (t: number) =>
      "Eleja S" +
      (((t - 1) % 4) + 1) +
      " como raiz. Interrompa exatamente um enlace que encaminhava quadros e observe um caminho alternativo entrar em uso. Mantenha todos os switches conectados.",
    hint: "Reduza a prioridade numérica da raiz desejada. Com todos os enlaces ativos, consulte a árvore e clique em uma das linhas azuis para interrompê-la.",
    initial: { priority: [8, 8, 8, 8], cost: [4, 4, 4, 4, 4, 4], down: [] },
  },
  {
    title: "Colisões Ethernet",
    icon: Radio,
    intro: "Compare o meio compartilhado com enlaces full-duplex.",
    theory:
      "No Ethernet half-duplex com hub, o CSMA/CD exige escutar o meio, detectar colisões e tentar novamente após recuo aleatório. Em um switch full-duplex, cada enlace ponto a ponto tem sentidos independentes. Fast Ethernet opera a 100 Mbit/s, Gigabit a 1 Gbit/s e Multi-Gigabit inclui 2,5 e 5 Gbit/s. PoE pode alimentar dispositivos pelo cabo metálico.",
    task: (t: number) =>
      "Ajuste a propagação para " +
      t +
      " µs. Registre uma colisão no hub, encontre o menor atraso de B que evita a colisão nesse meio e registre também o envio simultâneo no switch.",
    hint: "Antes de o sinal de A alcançar B, B acredita que o meio está livre. Na chegada exata, a bancada já considera o meio ocupado.",
    initial: { device: "Hub", delay: 3, offset: 0, trials: [] },
  },
];
