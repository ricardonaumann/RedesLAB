import {
  AudioWaveform,
  Binary,
  RadioTower,
  Layers2,
  ChartNoAxesCombined,
  Cable,
  Unplug,
} from "lucide-react";
import { cases } from "../server/model";
export const physical = [
  {
    title: "Sinais e ondas",
    icon: AudioWaveform,
    intro: "Compare ondas contínuas e níveis digitais.",
    theory:
      "A camada física converte bits em sinais elétricos, ópticos ou de rádio. A amplitude mede a excursão, a fase desloca a onda no ciclo e a frequência conta ciclos por segundo. No mesmo meio, frequências maiores correspondem a comprimentos de onda menores. Rádio e luz ocupam regiões diferentes do espectro eletromagnético.",
    task: (t: number) =>
      "Ajuste " +
      t +
      " MHz, fase de 90°, velocidade de 2 × 10⁸ m/s e ruído zero. Calcule o comprimento de onda em metros.",
    hint: "Use λ = v / f e lembre que 1 MHz equivale a um milhão de ciclos por segundo.",
    initial: {
      freq: 2,
      amp: 4,
      phase: 0,
      velocity: 2,
      noise: 1,
      digital: true,
      answer: "",
    },
  },
  {
    title: "Codificação digital",
    icon: Binary,
    intro: "Veja como os bits viram transições elétricas.",
    theory:
      "Em transmissão serial os bits seguem em sequência. Em paralelo há várias vias simultâneas. O receptor precisa identificar os limites de cada bit. Na comunicação síncrona há uma referência de relógio compartilhada ou recuperada do sinal. Na assíncrona, bits de início e parada delimitam caracteres.",
    task: (t: number) =>
      "Monte uma palavra de oito bits com exatamente " +
      t +
      " bits 1. Selecione Manchester e conte as transições dentro da palavra, incluindo as fronteiras entre bits.",
    hint: "Cada bit tem uma mudança central. Compare o último nível de um bit com o primeiro do seguinte. Ignore a entrada do primeiro bit.",
    initial: { bits: "10110010", coding: "NRZ-L", answer: "" },
  },
  {
    title: "Modulação digital",
    icon: RadioTower,
    intro: "Associe símbolos a pontos da constelação.",
    theory:
      "ASK modifica a amplitude da portadora, FSK alterna a frequência e PSK altera a fase. BPSK usa duas fases e QPSK usa quatro. QAM combina componentes em fase (I) e em quadratura (Q). Cada símbolo escolhe um ponto. A taxa de símbolos é medida em baud.",
    task: (t: number) =>
      "Em QPSK, ajuste " +
      t +
      " kbaud e forme uma sequência de oito bits que visite os quatro pontos da constelação. Calcule a taxa bruta em kbit/s.",
    hint: "Faça pares diferentes de bits. Multiplique a taxa de símbolos por log₂ do número de pontos.",
    initial: { bits: "00101100", mode: "BPSK", baud: 2, symbol: 0, answer: "" },
  },
  {
    title: "Multiplexação",
    icon: Layers2,
    intro: "Compartilhe um meio em tempo, frequência ou luz.",
    theory:
      "FDM separa faixas de frequência. TDM intercala intervalos de tempo. WDM combina diferentes comprimentos de onda em uma fibra. A multiplexação distribui recursos entre fluxos. A direção da comunicação pode ser simplex (um sentido), half-duplex (sentidos alternados) ou full-duplex (ambos simultâneos).",
    task: (t: number) =>
      "Use TDM com " +
      t +
      " fontes de 4 Mbit/s cada. Qual a taxa mínima do enlace em Mbit/s sem overhead?",
    hint: "Em um quadro cada fonte recebe uma janela igual. O enlace precisa transportar a soma das taxas.",
    initial: { mux: "FDM", channels: 3, slot: 0, speed: 2, answer: "" },
  },
  {
    title: "Ruído e capacidade",
    icon: ChartNoAxesCombined,
    intro: "Investigue os limites de Shannon e Nyquist.",
    theory:
      "Banda B é um intervalo de frequências. No modelo ideal sem ruído, Nyquist relaciona a banda e a quantidade M de níveis à taxa máxima. Para ruído branco gaussiano, Shannon usa a razão linear entre a potência recebida S e o ruído N. Esses limites teóricos não garantem a taxa efetiva.",
    task: (t: number) =>
      "Configure " +
      t +
      " kHz, sinal de 15 mW, ruído de 1 mW e 8 níveis. Calcule o menor dos dois limites em kbit/s.",
    hint: "Compare 2B log₂ M com B log₂(1 + S/N). Use a razão linear na fórmula de Shannon.",
    initial: { bw: 3, power: 8, noise: 2, levels: 4, answer: "" },
  },
  {
    title: "Fibra óptica",
    icon: Cable,
    intro: "Observe os caminhos da luz e o pulso na saída.",
    theory:
      "O núcleo tem índice de refração maior que o da casca. Acima do ângulo crítico em relação à normal, ocorre reflexão interna total. Na fibra multimodo, diferentes trajetórias contribuem para a dispersão modal. A monomodo ainda pode apresentar dispersão cromática. A atenuação reduz a potência recebida.",
    task: (t: number) =>
      "Selecione monomodo, " +
      t +
      " km e duas emendas. Calcule a perda total em dB, incluindo os dois conectores.",
    hint: "Some a perda por quilômetro multiplicada pela distância, 0,10 dB por emenda e 0,50 dB por conector.",
    initial: { fiber: "Multimodo", km: 2, splices: 0, angle: 6, answer: "" },
  },
  {
    title: "Meios de transmissão",
    icon: Unplug,
    intro: "Dimensione um enlace para um cenário realista.",
    theory:
      "A escolha depende de distância, taxa, custo, mobilidade e interferência. O par trançado reduz interferências e pode receber blindagem. Fibras dielétricas oferecem isolamento elétrico. O rádio permite mobilidade, mas o desempenho depende de obstáculos e do espectro compartilhado. Verifique a compatibilidade das duas extremidades.",
    task: (t: number) =>
      cases[t - 2][0] +
      " — selecione o conjunto de menor custo que atende ao cenário. Justifique sua decisão na conclusão.",
    hint: "Compare a distância, a taxa e o requisito do local com o catálogo. Para fibra, combine o tipo de núcleo e o transceptor.",
    initial: { medium: 0, port: 0 },
  },
];
