export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
export function parse4(s: string) {
  const octets = s?.split(".");
  if (
    octets?.length !== 4 ||
    !octets.every((v) => /^(0|[1-9]\d{0,2})$/.test(v) && Number(v) <= 255)
  )
    return null;
  return octets.reduce((v, b) => v * 256 + Number(b), 0);
}
export function dotted(n: number) {
  return [24, 16, 8, 0].map((i) => (n >>> i) & 255).join(".");
}
export function subnet(ip: string, prefix: number) {
  const n = parse4(ip);
  if (n === null || !Number.isInteger(prefix) || prefix < 0 || prefix > 32)
    return null;
  const size = 2 ** (32 - prefix),
    start = Math.floor(n / size) * size,
    end = start + size - 1,
    normal = prefix < 31;
  return {
    n,
    size,
    start,
    end,
    network: dotted(start),
    mask: dotted(2 ** 32 - size),
    broadcast: normal ? dotted(end) : "Não se aplica",
    first: dotted(start + Number(normal)),
    last: dotted(end - Number(normal)),
    hosts: size - (normal ? 2 : 0),
  };
}
export function kind4(n: number) {
  const has = (s: string, p: number) =>
    Math.floor(n / 2 ** (32 - p)) === Math.floor(parse4(s) / 2 ** (32 - p));
  if (n === 0) return "Não especificado";
  if (n === 4294967295) return "Broadcast limitado";
  if (has("10.0.0.0", 8) || has("172.16.0.0", 12) || has("192.168.0.0", 16))
    return "Privado";
  if (has("127.0.0.0", 8)) return "Loopback";
  if (has("169.254.0.0", 16)) return "Link-local";
  if (has("224.0.0.0", 4)) return "Multicast";
  if (has("100.64.0.0", 10)) return "Compartilhado · CGNAT";
  if (has("192.0.2.0", 24) || has("198.51.100.0", 24) || has("203.0.113.0", 24))
    return "Documentação";
  if (has("240.0.0.0", 4) || has("0.0.0.0", 8)) return "Reservado";
  return "Outro bloco · verifique a atribuição pública";
}
export const departments = ["Engenharia", "Comercial", "Suporte", "Gestão"];
export const needs = (t: number) => [8 * t + 2, 4 * t + 1, 2 * t + 1, t];
export const smallest = (n: number) => 32 - Math.ceil(Math.log2(n + 2));
export function plan(rows: number[][]) {
  return rows.map(([demand, start, prefix], i) => {
    const size = 2 ** (32 - prefix),
      end = start + size - 1;
    const conflicts = rows.flatMap(([, a, p], j) =>
      j !== i && start < a + 2 ** (32 - p) && a <= end ? [j] : [],
    );
    const errors = [];
    if (start % size) errors.push("Início desalinhado");
    if (end >= 256) errors.push("Fora do /24");
    if (size - 2 < demand) errors.push("Faltam endereços");
    if (conflicts.length)
      errors.push(
        "Sobreposição com " + conflicts.map((j) => departments[j]).join(", "),
      );
    return { demand, start, prefix, size, end, capacity: size - 2, errors };
  });
}
export function parse6(input: string): number[] | null {
  if (!input || input.length > 45) return null;
  let s = input;
  if (s.includes(".")) {
    const cut = s.lastIndexOf(":");
    const n = parse4(s.slice(cut + 1));
    if (cut < 0 || n === null) return null;
    s =
      s.slice(0, cut + 1) +
      (n >>> 16).toString(16) +
      ":" +
      (n & 65535).toString(16);
  }
  const parts = s.split("::");
  if (parts.length > 2) return null;
  const [a, b = []] = parts.map((p) => (p ? p.split(":") : []));
  const missing = 8 - a.length - b.length;
  if (parts.length === 1 ? missing !== 0 : missing < 1) return null;
  const words = [...a, ...Array(missing).fill("0"), ...b];
  return words.every((v) => /^[\da-f]{1,4}$/i.test(v))
    ? words.map((v) => parseInt(v, 16))
    : null;
}
export function compact(words: number[]) {
  const parts = words.map((v) => v.toString(16));
  if (words.slice(0, 5).every((v) => v === 0) && words[5] === 65535)
    return "::ffff:" + dotted(words[6] * 65536 + words[7]);
  let best = -1,
    length = 1;
  for (let i = 0; i < 8; i++) {
    let j = i;
    while (j < 8 && words[j] === 0) j++;
    if (j - i > length) {
      length = j - i;
      best = i;
    }
  }
  return best < 0
    ? parts.join(":")
    : parts.slice(0, best).join(":") +
        "::" +
        parts.slice(best + length).join(":");
}
export function ipv6(input: string, prefix: number) {
  const words = parse6(input);
  if (!words || !Number.isInteger(prefix) || prefix < 0 || prefix > 128)
    return null;
  const canonical = compact(words);
  const network = words.map(
    (v, i) => v & (65535 << Math.max(0, Math.min(16, 16 * i + 16 - prefix))),
  );
  const first = words[0];
  const kind =
    canonical === "::"
      ? "Não especificado"
      : canonical === "::1"
        ? "Loopback"
        : canonical.includes(".")
          ? "IPv4 mapeado"
          : first >>> 8 === 255
            ? "Multicast"
            : first >>> 6 === 1018
              ? "Link-local"
              : first >>> 9 === 126
                ? "Unique local"
                : first === 0x2001 && words[1] === 0xdb8
                  ? "Documentação"
                  : first >>> 13 === 1
                    ? "Global unicast"
                    : "Outro bloco";
  return {
    canonical,
    words,
    full: words.map((v) => v.toString(16).padStart(4, "0")).join(":"),
    network: compact(network),
    kind,
  };
}
export const ip6Example = (t: number) =>
  "2001:0DB8:000" + t + ":0000:0000:0000:0000:00AB";
export function fragments(
  bytes: number,
  mtu: number,
  version: number,
  df: boolean,
  source: boolean,
) {
  const base = version === 4 ? 20 : 40;
  if (bytes + base <= mtu)
    return [{ offset: 0, data: bytes, total: bytes + base, more: false }];
  if (version === 4 ? df : !source) return [];
  const header = base + (version === 6 ? 8 : 0);
  const chunk = Math.floor((mtu - header) / 8) * 8;
  const result = [];
  for (let sent = 0; sent < bytes; ) {
    const left = bytes - sent,
      data = left + header <= mtu ? left : chunk;
    result.push({
      offset: sent / 8,
      data,
      total: data + header,
      more: data < left,
    });
    sent += data;
  }
  return result;
}
export function checksum(bytes: number[]) {
  let sum = 0;
  for (let j = 0; j < bytes.length; j += 2)
    sum += 256 * bytes[j] + (bytes[j + 1] || 0);
  while (sum > 65535) sum = (sum & 65535) + (sum >>> 16);
  return ~sum & 65535;
}
const pair = (v: number) => [v >>> 8, v & 255];
export function header(
  version: number,
  bytes: number,
  ttl: number,
  proto: number,
  traffic: number,
  flow: number,
) {
  if (version === 4) {
    const raw = [
      69,
      traffic,
      ...pair(bytes + 20),
      18,
      52,
      64,
      0,
      ttl,
      proto,
      0,
      0,
      192,
      0,
      2,
      10,
      198,
      51,
      100,
      20,
    ];
    raw.splice(10, 2, ...pair(checksum(raw)));
    return raw;
  }
  return [
    96 + (traffic >> 4),
    ((traffic & 15) << 4) + (flow >> 16),
    ...pair(flow & 65535),
    ...pair(bytes),
    proto,
    ttl,
    ...parse6("2001:db8:1::10").flatMap(pair),
    ...parse6("2001:db8:2::20").flatMap(pair),
  ];
}
export function neighbor(version: number, host: number) {
  const hex = host.toString(16);
  return {
    ip: version === 4 ? "192.0.2." + host : "2001:db8:1::" + hex,
    mac: "02:00:00:00:00:" + hex.padStart(2, "0"),
    group: "ff02::1:ff00:" + hex,
  };
}
export const configModes = ["DHCPv4", "DHCPv6", "SLAAC"];
export function configSteps(mode: number, id: number) {
  const prefix = "2001:db8:" + id + "::",
    client = prefix + "10";
  const dad = [
    "DAD",
    "Estação → multicast",
    "A estação verifica se o endereço já existe. Nenhuma resposta conflitante na simulação.",
  ];
  const rs = [
    "RS",
    "Estação → ff02::2",
    "Solicita informações dos roteadores locais.",
  ];
  const ra = [
    "RA",
    "Roteador → ff02::1",
    "Anuncia " +
      prefix +
      "/64 e o roteador padrão fe80::1. " +
      (mode === 2
        ? "A = 1 habilita autoconfiguração."
        : "M = 1 indica configuração gerenciada."),
  ];
  if (mode === 0)
    return [
      ["Discover", "Cliente → broadcast", "Procura servidores DHCPv4."],
      ["Offer", "Servidor → cliente", "Propõe 192.168." + id + ".10/24."],
      ["Request", "Cliente → broadcast", "Solicita a oferta selecionada."],
      [
        "ACK",
        "Servidor → cliente",
        "Confirma a concessão e entrega as opções de configuração.",
      ],
    ];
  if (mode === 1)
    return [
      rs,
      ra,
      [
        "Solicit",
        "Cliente → ff02::1:2",
        "Procura servidores DHCPv6 ou agentes de retransmissão.",
      ],
      ["Advertise", "Servidor → cliente", "Oferece o endereço " + client + "."],
      [
        "Request",
        "Cliente → servidor via multicast",
        "Seleciona a oferta do servidor.",
      ],
      ["Reply", "Servidor → cliente", "Confirma o endereço e o prazo de uso."],
      dad,
    ];
  return [
    rs,
    ra,
    [
      "Formação",
      "Estação",
      "Combina o prefixo /64 e o identificador de interface fictício 0:0:0:10.",
    ],
    dad,
  ];
}
