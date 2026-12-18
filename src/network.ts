import {
  Binary,
  PanelsTopLeft,
  FileCode2,
  Split,
  Waypoints,
  ServerCog,
  Braces,
} from "lucide-react";
import { needs, ip6Example } from "../server/ip";
export const networkLabs = [
  {
    title: "Subnetting IPv4",
    icon: Binary,
    intro: "Separe os bits de rede e de host com a máscara CIDR.",
    theory:
      "Na camada de rede, IP entrega datagramas em regime de melhor esforço, sem garantir chegada ou ordem. As antigas classes A, B e C associavam endereços a tamanhos predefinidos. CIDR usa o comprimento do prefixo. O endereço de rede resulta do AND entre IP e máscara. Em uma LAN convencional, o último endereço é o broadcast da sub-rede.",
    task: (t: number) =>
      "Configure 192.168.10.74/" +
      (22 + t) +
      " e informe a rede, o broadcast e a quantidade de hosts utilizáveis.",
    hint: "Para esta LAN, reserve o primeiro e o último endereço. Compare a linha da máscara com os bits que permanecem no endereço de rede.",
    refs: [4632, 3021, 1918],
    initial: {
      ip: "192.168.10.75",
      prefix: 24,
      network: "",
      broadcast: "",
      hosts: "",
    },
  },
  {
    title: "Planejamento VLSM",
    icon: PanelsTopLeft,
    intro: "Distribua o espaço de endereços entre quatro departamentos.",
    theory:
      "VLSM permite usar máscaras diferentes no mesmo plano de endereçamento. Cada bloco deve começar em um múltiplo do seu tamanho e comportar os hosts, a rede e o broadcast. Reserve primeiro as maiores redes para reduzir a fragmentação do espaço livre.",
    task: (t: number) =>
      "No bloco 192.168.10.0/24, atenda respectivamente " +
      needs(t).join(", ") +
      " hosts em Engenharia, Comercial, Suporte e Gestão. Use o menor bloco possível para cada setor, sem sobreposição.",
    hint: "Aumente a demanda em duas unidades e arredonde para a próxima potência de dois. O início do próximo bloco precisa respeitar seu alinhamento.",
    refs: [1878, 4632],
    initial: { rows: needs(5).map((n) => [n, 0, 24]) },
  },
  {
    title: "Cabeçalhos IP",
    icon: FileCode2,
    intro: "Construa datagramas e interprete os campos em hexadecimal.",
    theory:
      "O IPv4 informa o tamanho total e verifica a integridade do cabeçalho. No IPv6 o cabeçalho base tem 40 bytes, sem checksum próprio. Payload Length conta os bytes seguintes, incluindo possíveis extensões. Em ambos, a contagem de saltos limita a vida do pacote. A pilha dupla permite que IPv4 e IPv6 coexistam no mesmo equipamento.",
    task: (t: number) =>
      "Selecione IPv6, UDP, Hop Limit 64 e " +
      100 * t +
      " bytes após o cabeçalho base. Informe o tamanho total do pacote IPv6 sem extensões.",
    hint: "Observe a diferença entre o comprimento total no IPv4 e o campo Payload Length no IPv6. Os dados já incluem o cabeçalho de transporte.",
    refs: [791, 8200],
    initial: {
      version: 4,
      bytes: 800,
      ttl: 32,
      proto: 6,
      traffic: 0,
      flow: 0,
      answer: "",
    },
  },
  {
    title: "Fragmentação IP",
    icon: Split,
    intro: "Observe o que acontece quando um datagrama excede a MTU.",
    theory:
      "A MTU limita o tamanho do pacote IP no enlace. Um roteador IPv4 pode fragmentar se DF estiver desmarcado. Com DF ativo, descarta o pacote grande e sinaliza a necessidade de fragmentação por ICMP. Em IPv6, roteadores enviam ICMPv6 Packet Too Big e somente a origem fragmenta. A remontagem acontece no destino.",
    task: (t: number) =>
      "No IPv4, envie " +
      t * 1000 +
      " bytes de dados com MTU 1500 e DF desativado. Informe o número de fragmentos e o offset do último, em unidades de oito bytes.",
    hint: "Desconte 20 bytes de cada MTU. Exceto no último fragmento, a quantidade de dados deve ser múltipla de oito.",
    refs: [791, 8200, 4443],
    initial: {
      version: 4,
      bytes: 4000,
      mtu: 1500,
      df: true,
      source: false,
      count: "",
      offset: "",
    },
  },
  {
    title: "ARP e NDP",
    icon: Waypoints,
    intro: "Resolva endereços locais e veja o cache de vizinhos mudar.",
    theory:
      "Para entregar um quadro na LAN, a origem precisa do MAC do próximo salto. ARP usa uma solicitação em broadcast para IPv4. No IPv6, o NDP utiliza ICMPv6 e multicast de nó solicitado. Para destinos remotos, a resolução é a do próximo roteador. Aqui todos os vizinhos estão na mesma LAN.",
    task: (t: number) =>
      "Resolva o vizinho " +
      t +
      " por ARP e por NDP. Faça uma segunda consulta ARP para o mesmo vizinho, usando o cache. Conserve os registros até a entrega.",
    hint: "Avance até o fim de cada consulta. Inicie outra para observar a entrega sem nova solicitação em broadcast.",
    refs: [826, 4861, 4291],
    initial: { version: 4, host: 2, step: 0, events: [] },
  },
  {
    title: "DHCP e SLAAC",
    icon: ServerCog,
    intro: "Acompanhe a configuração automática de uma estação.",
    theory:
      "Na configuração estática, os parâmetros são fornecidos manualmente. DHCPv4 negocia uma concessão de endereço e opções. DHCPv6 pode atribuir endereços e outras informações. No IPv6, Router Advertisements anunciam o roteador padrão. Com SLAAC, a estação forma o próprio endereço a partir de um prefixo anunciado.",
    task: (t: number) =>
      "Na rede " +
      t +
      ", conclua uma configuração por DHCPv4, uma por DHCPv6 e uma por SLAAC. Termine com o endereço SLAAC ativo.",
    hint: "Compare quem escolhe o endereço em cada caso. Avance até a confirmação ou até terminar a detecção de endereço duplicado (DAD).",
    refs: [2131, 8415, 4862],
    initial: { mode: 0, id: 2, step: 0, events: [] },
  },
  {
    title: "Endereçamento IPv6",
    icon: Braces,
    intro: "Expanda endereços, comprima zeros e calcule prefixos IPv6.",
    theory:
      "Um endereço IPv6 contém 128 bits em oito grupos de 16. Na representação canônica, remova zeros iniciais, use letras minúsculas e substitua por :: a primeira sequência mais longa de dois ou mais grupos nulos. O IPv6 usa multicast em vez de broadcast. Anycast depende da atribuição e do roteamento e não pode ser identificado só pela escrita do endereço.",
    task: (t: number) =>
      "Use " +
      ip6Example(t) +
      " com prefixo /48. Informe o endereço em forma canônica e a rede comprimida com a indicação /48.",
    hint: "Os três primeiros grupos pertencem à rede. O bloco 2001:db8::/32 é reservado para documentação.",
    refs: [4291, 5952, 3849],
    initial: { ip: ip6Example(5), prefix: 64, short: "", network: "" },
  },
];
