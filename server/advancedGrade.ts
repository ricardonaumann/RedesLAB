import { z } from "zod";
import { createHash, verify, createPublicKey } from "node:crypto";
import { exercises, validConfig, isCrypto } from "./exercises";
import { distance } from "./practiceCrypto";
const schema = {
  amount: z.int().min(2).max(8),
  config: z.array(z.int().min(0).max(16)).max(7),
  text: z.string().max(32),
  step: z.int().min(0).max(32),
  answer: z.string().max(5),
  proof: z.array(z.string().max(2200)).max(16),
};
export const advancedSchemas = exercises.map(() => schema);
const goals = [
  [1, 1, 1],
  [2, 1],
  [1, 0, 1],
  [0, 0, 1, 1],
  [1, 1, 1],
  [2, 1],
  [1, 1],
  [0, 2, 1],
  [1, 1],
  [6, 1, 1, 2, 0],
  [1, 1],
  [1, 1],
  [1, 0],
  [1],
  [1],
  [1],
  [1],
  [1, 1, 1, 1, 1],
  [1, 1, 1],
  [1, 1],
  [1, 1, 1, 2, 1, 1, 1],
  [1, 1],
  [1, 1],
  [1, 1, 1],
  [2, 1],
  [1, 1, 1, 1, 1, 1],
  [1, 1, 0, 1],
  [1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
];
export const advancedQuestions = [
  ["Qual serviço usa SSH?", "SFTP", "FTPS", "FTP", 0],
  ["Qual protocolo sincroniza pastas de mensagens?", "SMTP", "IMAP", "DNS", 1],
  [
    "O que permite passar em DMARC?",
    "Apenas o nome exibido",
    "Assunto válido",
    "SPF ou DKIM válido com alinhamento",
    2,
  ],
  ["O que identifica uma entrada na árvore LDAP?", "DN", "MTU", "TTL", 0],
  ["Qual operação altera um objeto gravável?", "GET", "SET", "Trap", 1],
  [
    "Vários APs atrás do mesmo switch caíram juntos. Qual componente verificar primeiro?",
    "Todos os celulares",
    "Servidor de e-mail",
    "Switch e seu enlace",
    2,
  ],
  ["Qual protocolo transporta a voz na simulação?", "RTP", "SIP", "RTCP", 0],
  [
    "O que é jitter?",
    "Largura de banda",
    "Variação do atraso",
    "Número da porta",
    1,
  ],
  [
    "Como reduzir interrupções durante uma queda de capacidade?",
    "Esvaziar o buffer",
    "Aumentar a taxa de vídeo",
    "Selecionar uma taxa menor",
    2,
  ],
  [
    "Qual risco existe com prioridade estrita sob carga elevada?",
    "Classes inferiores podem ficar sem serviço",
    "Todo atraso desaparece",
    "O enlace ganha capacidade",
    0,
  ],
  [
    "Qual mecanismo pode adiar o envio em vez de descartar imediatamente?",
    "Policing",
    "Shaping",
    "DNS",
    1,
  ],
  [
    "Quando ICE seleciona um relay, qual serviço o fornece?",
    "SIP",
    "SMTP",
    "TURN",
    2,
  ],
  [
    "Qual modo nesta bancada autentica o conteúdo além de cifrá-lo?",
    "GCM",
    "CTR isolado",
    "Nenhum",
    0,
  ],
  [
    "Para cifrar uma mensagem RSA ao destinatário, qual chave se usa?",
    "Privada do remetente",
    "Pública do destinatário",
    "Privada do destinatário",
    1,
  ],
  ["Qual é o comprimento de SHA-256?", "32 bits", "128 bits", "256 bits", 2],
  [
    "Qual chave permite verificar uma assinatura?",
    "Pública do signatário",
    "Privada do leitor",
    "Chave da rede",
    0,
  ],
  [
    "O que os participantes trocam no ECDH?",
    "As chaves privadas",
    "As chaves públicas",
    "O segredo final",
    1,
  ],
  [
    "O que fazer diante de revogação confirmada?",
    "Usar até vencer",
    "Ignorar se o nome coincide",
    "Recusar o certificado",
    2,
  ],
  [
    "Qual versão usa key_share no ClientHello deste cenário?",
    "TLS 1.3",
    "TLS 1.2",
    "Nenhuma",
    0,
  ],
  [
    "Qual controle verifica a identidade do servidor?",
    "Compressão",
    "Validação da cadeia e do nome",
    "Aumento do TTL",
    1,
  ],
  [
    "Duas regras coincidem. Qual decide aqui?",
    "A última",
    "A mais permissiva",
    "A primeira",
    2,
  ],
  [
    "Como o filtro reconhece o retorno esperado?",
    "Tabela de estados",
    "Nome do navegador",
    "Tamanho da tela",
    0,
  ],
  [
    "Qual modo pode bloquear diretamente o evento?",
    "IDS passivo",
    "IPS",
    "Coletor de métricas",
    1,
  ],
  [
    "O que o modo túnel do IPsec encapsula?",
    "Somente a porta",
    "Apenas o nome DNS",
    "O pacote IP interno",
    2,
  ],
  [
    "Qual medida pode reduzir demanda antes do enlace?",
    "Filtragem a montante",
    "Aumentar logs locais",
    "Desativar métricas",
    0,
  ],
  [
    "Onde posicionar o servidor público nesta arquitetura?",
    "Zona do banco",
    "DMZ",
    "Rede de gestão",
    1,
  ],
  [
    "Qual ação restringe um dispositivo fora da política?",
    "Acesso total",
    "Ignorar postura",
    "Zona de remediação",
    2,
  ],
  [
    "O que ajuda a correlacionar alertas das duas fontes?",
    "Ativo e intervalo de tempo",
    "Somente a cor do ícone",
    "Quantidade de painéis",
    0,
  ],
  [
    "Como verificar se um backup atende à recuperação?",
    "Presumir que funciona",
    "Testar a restauração",
    "Contar as pastas",
    1,
  ],
];
const hex = (s: string, n: number) => s?.length === n && /^[0-9a-f]+$/.test(s);
export function advancedGrade(i: number, x: any, t: number) {
  if (
    !z.object(schema).safeParse(x).success ||
    x.amount !== t ||
    !validConfig(i, x.config) ||
    x.config.join() !== goals[i].join()
  )
    return false;
  const model = exercises[i].run(t, x.config, x.text);
  if (x.step !== model.events.length) return false;
  const p: string[] = x.proof;
  let expected = model.value;
  if (isCrypto(i) && !x.text.trim()) return false;
  if (
    i === 12 &&
    !(
      p.length === 3 &&
      hex(p[0], 24) &&
      hex(p[1], (Buffer.byteLength(x.text.repeat(t)) + 16) * 2) &&
      p[2] === x.text.repeat(t)
    )
  )
    return false;
  if (
    i === 13 &&
    !(p.length === 3 && hex(p[0], 64) && hex(p[1], 512) && p[2] === x.text + t)
  )
    return false;
  if (i === 14) {
    const hashes = ["", "."].map((s) =>
      createHash("sha256")
        .update(x.text + t + s)
        .digest("hex"),
    );
    if (p.join() !== hashes.join()) return false;
    expected = distance(...(hashes as [string, string]));
  }
  if (i === 15) {
    if (
      !hex(p[0], 182) ||
      !hex(p[1], 128) ||
      p[2] !== "Válida" ||
      p[3] !== "Inválida"
    )
      return false;
    try {
      const key = createPublicKey({
        key: Buffer.from(p[0], "hex"),
        type: "spki",
        format: "der",
      });
      if (
        key.asymmetricKeyType !== "ec" ||
        key.asymmetricKeyDetails?.namedCurve !== "prime256v1" ||
        !verify(
          "sha256",
          Buffer.from(x.text + t),
          { key, dsaEncoding: "ieee-p1363" },
          Buffer.from(p[1], "hex"),
        )
      )
        return false;
    } catch {
      return false;
    }
  }
  if (
    i === 16 &&
    (p.length !== t * 2 ||
      !p.every((s, j) => hex(s, 64) && s === p[j ^ 1]) ||
      new Set(p).size !== t)
  )
    return false;
  return x.answer === String(expected);
}
