import {
  MapPinned,
  ChartNoAxesCombined,
  Timer,
  Grid2X2,
  Globe2,
  RadioTower,
} from "lucide-react";
import { bands, divider, scenarios, targetCoverage } from "../server/radio";
export const wifi = [
  {
    title: "Cobertura Wi-Fi",
    icon: MapPinned,
    intro: "Desenhe a planta e descubra onde o sinal enfraquece.",
    theory:
      "A potência em dBm é expressa em relação a 1 mW. Quanto menos negativo for o nível recebido, mais forte é o sinal. A diferença entre sinal e ruído em dBm fornece a SNR em dB. Paredes atenuam o sinal. Reflexão e multipercurso também alteram a recepção em ambientes reais.",
    task: (t: number) =>
      "Na planta de duas salas, mantenha a parede central de concreto. Use dois APs de 5 GHz, um em cada sala, com até 18 dBm por AP. Obtenha pelo menos " +
      targetCoverage(t) +
      "% da área com sinal de −60 dBm ou melhor.",
    hint: "Comece com a planta Duas salas. Afaste cada AP dos cantos e confira a cobertura das extremidades com a sonda. Paredes adicionais podem dificultar o desafio.",
    initial: { aps: [[6, 5, 15, 1]], walls: [divider], probe: [25, 15] },
  },
  {
    title: "Canais Wi-Fi",
    icon: ChartNoAxesCombined,
    intro: "Planeje três redes e compare suas faixas de frequência.",
    theory:
      "O canal indica onde o rádio opera no espectro. Canais mais largos podem aumentar a taxa de dados, mas deixam menos espaço para redes vizinhas. Canais coincidentes compartilham tempo de transmissão. Sobreposição parcial pode gerar interferência. A potência altera o nível do sinal, sem mudar a largura configurada.",
    task: (t: number) =>
      "Na banda de " +
      bands[(t - 2) % 3] +
      ", configure as três redes com " +
      ((t - 2) % 3 ? 40 : 20) +
      " MHz e " +
      (10 + t) +
      " dBm cada. Elimine a sobreposição entre todos os pares.",
    hint: "Compare a distância entre as frequências centrais com a soma das meias larguras. As bordas dos blocos podem se tocar.",
    initial: {
      band: 0,
      nets: [
        [0, 20, 15],
        [2, 20, 17],
        [6, 20, 13],
      ],
    },
  },
  {
    title: "Acesso com CSMA/CA",
    icon: Timer,
    intro: "Avance no tempo e investigue o terminal oculto.",
    theory:
      "Uma estação aguarda o meio livre, respeita o DIFS e desconta o backoff em intervalos livres. Duas estações ocultas podem não perceber a transmissão uma da outra. A troca RTS/CTS permite que o AP anuncie uma reserva. Ainda pode haver colisão entre pedidos simultâneos.",
    task: (t: number) =>
      "Ative o cenário de terminais ocultos. Ajuste A para " +
      t +
      " e B para " +
      (t + 2) +
      " intervalos de backoff. Registre dois ensaios mantendo os contadores, um sem RTS/CTS e outro com a reserva habilitada.",
    hint: "Sem reserva, B tenta transmitir enquanto A ainda envia dados. Observe quando a resposta CTS do AP interrompe a contagem de B.",
    initial: { a: 2, b: 4, hidden: true, rts: false, step: 0, runs: [] },
  },
  {
    title: "OFDMA e MU-MIMO",
    icon: Grid2X2,
    intro: "Distribua clientes entre frequência e espaço.",
    theory:
      "OFDM divide o canal em subportadoras. Com OFDMA, grupos de subportadoras formam unidades de recurso (RUs) atribuídas a clientes. MU-MIMO separa transmissões no espaço, com auxílio de técnicas como beamforming. Wi-Fi 5 introduziu MU-MIMO no downlink. Wi-Fi 6 trouxe OFDMA, 6E estendeu a operação a 6 GHz e Wi-Fi 7 inclui operação em múltiplos enlaces (MLO).",
    task: (t: number) =>
      "Atenda " +
      t +
      " clientes em uma rodada, com dois fluxos espaciais por RU e o menor número possível de RUs. Informe quantas posições ficam ociosas.",
    hint: "Cada posição atende um cliente. Compare o produto entre RUs e fluxos com a quantidade de clientes.",
    initial: { clients: 5, units: 1, streams: 1, answer: "" },
  },
  {
    title: "Tecnologias de acesso",
    icon: Globe2,
    intro: "Escolha um serviço de Internet para cada cenário.",
    theory:
      "xDSL utiliza pares metálicos, HFC combina fibra e coaxial com DOCSIS e FTTH leva fibra ao imóvel. GPON e XGS-PON compartilham a rede óptica passiva. Redes 4G e 5G atendem usuários móveis. FWA fornece acesso por rádio a um ponto fixo. Satélites LEO ficam mais próximos da Terra que os geoestacionários (GEO).",
    task: (t: number) =>
      scenarios[t - 2][0] +
      " — compare pelo menos duas ofertas, inclua a escolhida e selecione a de menor custo que atende simultaneamente à disponibilidade, às taxas e à latência.",
    hint: "Filtre primeiro pela disponibilidade local. Confira a taxa de envio separadamente da taxa de recepção e verifique o teto de latência.",
    initial: { plan: 0, compare: [] },
  },
  {
    title: "Roaming Wi-Fi",
    icon: RadioTower,
    intro: "Mova uma estação e acompanhe a mudança de associação.",
    theory:
      "No modo infraestrutura, uma estação descobre uma rede, autentica-se e associa-se ao AP. O SSID identifica o nome da rede e o BSSID identifica o conjunto básico de serviço (BSS). Vários BSS interligados podem formar um ESS. A controladora pode auxiliar, mas nesta simulação a estação decide quando mudar de AP.",
    task: (t: number) =>
      "Configure potência de 18 dBm, limiar de −68 dBm e margem de " +
      t +
      " dB. Percorra o corredor de 0 a 60 m, sempre para frente, em passos de até 5 m. Realize uma única troca de AP.",
    hint: "Ajuste os parâmetros antes de sair. Use Avançar 5 m para coletar amostras. A troca exige que o sinal atual caia abaixo do limiar e que o outro AP tenha vantagem suficiente.",
    initial: { positions: [0], threshold: -70, margin: 3, power: 18 },
  },
];
