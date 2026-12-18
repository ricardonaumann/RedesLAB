export const codings = ["NRZ-L", "NRZI", "Manchester", "AMI"] as const;
export const modulations = ["ASK", "FSK", "BPSK", "QPSK", "16-QAM"] as const;
export const muxes = ["FDM", "TDM", "WDM"] as const;
export function encode(bits: string, mode: string) {
  let level = -1,
    ami = -1;
  return [...bits].flatMap((bit) => {
    const one = bit === "1";
    if (mode === "Manchester") return one ? [-1, 1] : [1, -1];
    if (mode === "NRZI") {
      if (one) level = -level;
    } else if (mode === "AMI") {
      if (one) ami = -ami;
      level = one ? ami : 0;
    } else level = one ? 1 : -1;
    return [level, level];
  });
}
export function transitions(bits: string, mode: string) {
  const levels = encode(bits, mode);
  return levels.filter((v, i) => i > 0 && v !== levels[i - 1]).length;
}
export const media = [
  {
    name: "Par trançado Cat 6",
    port: "1000BASE-T · RJ45",
    meters: 100,
    speed: 1,
    cost: 1,
  },
  {
    name: "Par trançado Cat 6A",
    port: "10GBASE-T · RJ45",
    meters: 100,
    speed: 10,
    cost: 2,
  },
  {
    name: "Fibra multimodo OM3",
    port: "10GBASE-SR · SFP+ LC",
    meters: 300,
    speed: 10,
    cost: 3,
  },
  {
    name: "Fibra monomodo OS2",
    port: "10GBASE-LR · SFP+ LC",
    meters: 10000,
    speed: 10,
    cost: 4,
  },
  {
    name: "Rádio Wi-Fi",
    port: "Ponto de acesso e adaptador Wi-Fi",
    meters: 30,
    speed: 0.3,
    cost: 2,
  },
];
export const cases = [
  ["Escritório · impressora", 40, 1, "fixo"],
  ["Estúdio · edição de vídeo", 85, 10, "fixo"],
  ["Fábrica · motores próximos", 70, 1, "isolamento"],
  ["Campus · dois blocos", 2800, 10, "isolamento"],
  ["Biblioteca · tablets", 20, 0.1, "mobilidade"],
  ["Datacenter · racks distantes", 230, 10, "fixo"],
  ["Campus · prédio remoto", 7500, 1, "fixo"],
] as const;
export function checks(target: number, medium: number, port: number) {
  const [, meters, speed, need] = cases[target - 2],
    m = media[medium];
  return [
    m.port === media[port]?.port,
    m.meters >= meters,
    m.speed >= speed,
    need === "mobilidade"
      ? medium === 4
      : need === "isolamento"
        ? medium === 2 || medium === 3
        : medium !== 4,
  ];
}
export function optimal(target: number, medium: number, port: number) {
  return (
    !!media[medium] &&
    checks(target, medium, port).every(Boolean) &&
    !media.some(
      (m, i) =>
        m.cost < media[medium].cost && checks(target, i, i).every(Boolean),
    )
  );
}
