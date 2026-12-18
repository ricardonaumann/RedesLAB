// Modelos didáticos compartilhados. Nenhum cenário abre conexões reais.
export const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
const yes = (v: unknown) => (v ? "Sim" : "Não");
type Stat = [string, string | number];
type Series = [string, number[]];
function result(
  value: number,
  stats: Stat[],
  events: string[],
  series: Series[] = [],
  table: string[][] = [],
) {
  return { value, stats, events, series, table };
}
function lab(
  title: string,
  refs: number[],
  theory: string,
  parameter: string,
  fields: string[],
  objective: string,
  question: string,
  run: (t: number, v: number[], text: string) => ReturnType<typeof result>,
) {
  return {
    title,
    refs,
    theory,
    parameter,
    fields: fields.map((f) => f.split("|")),
    objective,
    question,
    run,
  };
}
export const exercises = [
  lab(
    "FTP, FTPS e SFTP",
    [959, 4217, 4253],
    "FTP separa controle e dados. FTPS explícito negocia TLS no canal de controle e usa PROT P para proteger os dados. SFTP transfere arquivos sobre SSH em uma conexão. Compare os canais e a autenticação simulada.",
    "Arquivos",
    [
      "Serviço|FTP|FTPS explícito|SFTP",
      "Autenticação|Recusada|Aceita",
      "Dados FTP|Ativo|Passivo",
    ],
    "Transfira os arquivos por FTPS explícito em modo passivo com autenticação aceita.",
    "Quantas conexões TCP foram abertas?",
    (t, [p, a, m]) => {
      const s = p === 2,
        events = [
          s
            ? "SSH · conexão TCP na porta 22"
            : "Controle FTP · conexão TCP na porta 21",
          ...(p
            ? [
                s
                  ? "SSH · verificar identidade do servidor"
                  : "AUTH TLS · proteger o controle",
              ]
            : []),
          a ? "Usuário autenticado" : "Autenticação recusada",
        ];
      if (a) {
        if (p === 1) events.push("PBSZ 0 e PROT P · proteger os dados");
        events.push(
          ...seq(t).map(
            (i) =>
              "Arquivo " +
              (i + 1) +
              " · " +
              (s
                ? "subsistema SFTP"
                : (m ? "PASV · cliente conecta" : "PORT · servidor conecta") +
                  " · " +
                  (p ? "TLS" : "sem proteção")),
          ),
        );
      }
      events.push("Encerramento");
      const n = 1 + (a && !s ? t : 0);
      return result(
        n,
        [
          ["Conexões", n],
          ["Arquivos enviados", a * t],
          ["Proteção", s ? "SSH" : p ? "TLS" : "Nenhuma"],
        ],
        events,
      );
    },
  ),
  lab(
    "Correio eletrônico",
    [5321, 9051, 1939],
    "O cliente submete a mensagem ao servidor de envio. O servidor consulta o MX e entrega por SMTP. IMAP sincroniza a caixa. POP3 permite baixar e marcar para remoção na saída.",
    "Mensagens",
    [
      "Leitura|IMAP|POP3 com remoção|POP3 com cópia",
      "Servidor de destino|Offline|Online",
    ],
    "Entregue o lote e baixe por POP3 mantendo uma cópia no servidor.",
    "Quantas mensagens ficam na caixa do servidor?",
    (t, [m, on]) => {
      const n = on && m !== 1 ? t : 0;
      return result(
        n,
        [
          ["Fila SMTP", on ? 0 : t],
          ["Caixa remota", n],
          ["Lidas", on ? t : 0],
        ],
        [
          "Remetente → servidor de submissão · " + t + " mensagens",
          "DNS · MX aponta para mx.campus.test",
          ...(on
            ? [
                "SMTP → servidor de destino · 250 OK",
                "Entrega na caixa de entrada",
                m
                  ? "POP3 · RETR e " +
                    (m === 1 ? "DELE seguido de QUIT" : "QUIT sem DELE")
                  : "IMAP · SELECT e FETCH",
                "Destinatário · leitura concluída",
              ]
            : ["Destino indisponível · manter na fila para nova tentativa"]),
        ],
      );
    },
  ),
  lab(
    "Segurança de e-mail",
    [7208, 6376, 7489],
    "Analise cabeçalhos sintéticos. DMARC passa com SPF ou DKIM válido e alinhado ao domínio visível em From. Aqui o alinhamento é estrito e a política solicita rejeição em caso de falha.",
    "Lote",
    [
      "SPF|Falha|Passa sem alinhar|Passa alinhado",
      "DKIM|Falha|Passa sem alinhar|Passa alinhado",
      "Conclusão|Aceitar|Rejeitar",
    ],
    "Simule SPF válido sem alinhamento e DKIM inválido. Selecione a decisão coerente com DMARC.",
    "Quantas mensagens deste lote homogêneo falham em DMARC?",
    (t, [s, k, d]) => {
      const pass = s === 2 || k === 2,
        n = pass ? 0 : t;
      return result(
        n,
        [
          ["DMARC", pass ? "Passa" : "Falha"],
          ["Falhas", n],
          ["Sua decisão", !!d !== pass ? "Coerente" : "Rever"],
        ],
        [
          "From: secretaria@campus.test",
          "Return-Path: aviso@" +
            (s === 2 ? "campus" : "outro") +
            ".test · SPF " +
            (s ? "pass" : "fail"),
          "DKIM-Signature: d=" +
            (k === 2 ? "campus" : "outro") +
            ".test · DKIM " +
            (k ? "pass" : "fail"),
          "Política p=reject · " + (pass ? "aceitar" : "rejeitar"),
        ],
      );
    },
  ),
  lab(
    "Diretório LDAP",
    [4511, 4519],
    "O DN identifica uma entrada na árvore. Organize usuários em unidades e atribua grupos. A consulta simulada aplica uma base e um filtro de associação.",
    "Usuários",
    [
      "Unidade|Alunos|Docentes",
      "Grupo|Laboratório|Biblioteca",
      "Membros|Todos|Somente IDs pares|Somente IDs ímpares",
      "Consulta|Todos os usuários|Grupo Laboratório|Grupo Biblioteca",
    ],
    "Crie usuários em Alunos, associe os IDs pares ao grupo Laboratório e consulte esse grupo.",
    "Quantas entradas a busca retorna?",
    (t, [ou, g, m, q]) => {
      const group = ["Laboratório", "Biblioteca"][g],
        base = "ou=" + (ou ? "Docentes" : "Alunos") + ",dc=campus,dc=test";
      const rows = seq(t).map((i) => {
        const member = !m || (i + 1) % 2 === m - 1;
        return [
          "uid=u" + (i + 1),
          member ? group : "—",
          yes(!q || (member && q === g + 1)),
        ];
      });
      const n = rows.filter((r) => r[2] === "Sim").length;
      return result(
        n,
        [
          ["Usuários", t],
          ["Membros", rows.filter((r) => r[1] !== "—").length],
          ["Resultados", n],
        ],
        [
          "Raiz · dc=campus,dc=test",
          "Criar " + base,
          "Criar grupo cn=" + group + " e associar membros",
          "SEARCH · " +
            base +
            " · " +
            (q
              ? "(memberOf=cn=" +
                ["Laboratório", "Biblioteca"][q - 1] +
                ",dc=campus,dc=test)"
              : "(uid=*)"),
        ],
        [],
        [["Entrada", "Grupo", "Retorno"], ...rows],
      );
    },
  ),
  lab(
    "Gerenciamento SNMP",
    [3416, 2863],
    "O gerente lê objetos da MIB por GET. SET requer permissão e um objeto gravável. Neste cenário cada agente envia linkDown ao desativar uma interface ativa.",
    "Agentes",
    [
      "Operação|GET|SET down|SET up",
      "Objeto|ifOperStatus|ifAdminStatus",
      "Perfil|Leitura|Leitura e escrita",
    ],
    "Use o perfil de escrita e aplique SET down em ifAdminStatus nos agentes.",
    "Quantas notificações linkDown foram geradas?",
    (t, [op, obj, rw]) => {
      const ok = op && obj && rw,
        n = ok && op === 1 ? t : 0,
        oid = "1.3.6.1.2.1.2.2.1." + (obj ? 7 : 8) + ".1";
      return result(
        n,
        [
          ["Agentes", t],
          ["Estado final", n ? "down" : "up"],
          ["Notificações", n],
        ],
        [
          "MIB · OID " + oid,
          ...seq(t).map(
            (i) =>
              "Agente " +
              (i + 1) +
              " · " +
              (!op
                ? "GET → up(1)"
                : !ok
                  ? "SET recusado · " +
                    (!obj ? "somente leitura" : "sem permissão")
                  : n
                    ? "SET down(2) → linkDown"
                    : "SET up(1) → sem mudança"),
          ),
        ],
      );
    },
  ),
  lab(
    "Central de monitoramento",
    [3416, 2863],
    "Compare tráfego e disponibilidade em 26 equipamentos. O painel alerta acima de 80% de 500 Mbps e registra um evento por equipamento indisponível. A falha de distribuição afeta os APs ligados ao switch.",
    "APs dependentes",
    [
      "Incidente|Operação normal|Pico de utilização|Falha de distribuição",
      "Diagnóstico|Capacidade insuficiente|Falha no switch|Sem falhas",
    ],
    "Simule a falha de distribuição e identifique a causa comum das indisponibilidades.",
    "Quantos equipamentos ficam indisponíveis, incluindo o switch?",
    (t, [fault, diag]) => {
      const n = fault === 2 ? t + 1 : 0,
        down = [
          120,
          240,
          410,
          350,
          280,
          300,
          390,
          320,
          ...(fault === 2
            ? [60, 45, 38, 40]
            : fault
              ? [430, 470, 490, 480]
              : [260, 300, 290, 250]),
        ],
        up = down.map((v, i) => Math.round(v * (i % 2 ? 0.32 : 0.21)));
      return result(
        n,
        [
          ["Disponíveis", 26 - n],
          ["Indisponíveis", n],
          ["Alertas", n + down.filter((v) => v > 400).length],
          ["Diagnóstico", diag === [2, 0, 1][fault] ? "Compatível" : "Revisar"],
        ],
        down.map(
          (v, i) =>
            8 +
            i +
            "h · " +
            v +
            " Mbps ↓ · " +
            up[i] +
            " Mbps ↑ · " +
            (v > 400
              ? "Alerta de utilização"
              : n && i >= 8
                ? "SW-01 sem resposta · " + t + " APs isolados"
                : "Normal"),
        ),
        [
          ["Entrada (Mbps)", down],
          ["Saída (Mbps)", up],
        ],
        [
          ["Equipamento", "Estado", "Dependência"],
          ["SW-01", n ? "Offline" : "Online", "Core"],
          ...seq(t).map((i) => [
            "AP-0" + (i + 1),
            n ? "Offline" : "Online",
            "SW-01",
          ]),
          ["Outros " + (25 - t), "Online", "Core"],
        ],
      );
    },
  ),
  lab(
    "Telefonia VoIP",
    [3261, 3550],
    "SIP negocia e encerra sessões. RTP carrega a voz e RTCP informa estatísticas de recepção. Aqui uma chamada envia 50 pacotes por segundo em um sentido.",
    "Duração (s)",
    [
      "Destino|Ocupado|Disponível",
      "Qualidade|Sem perdas|Perder 1 a cada 10 pacotes",
    ],
    "Complete uma chamada com destino disponível e perda de um pacote em dez.",
    "Quantos pacotes RTP chegam ao destino?",
    (t, [ok, l]) => {
      const n = t * ok * (l ? 45 : 50);
      return result(
        n,
        [
          ["Enviados", t * ok * 50],
          ["Recebidos", n],
          ["Perdas", t * ok * 50 - n],
        ],
        [
          "SIP · INVITE com oferta SDP",
          ...(ok
            ? [
                "180 Ringing",
                "200 OK com resposta SDP",
                "ACK",
                ...seq(t).map(
                  (i) =>
                    "RTP · segundo " +
                    (i + 1) +
                    " · " +
                    (l ? 45 : 50) +
                    " pacotes recebidos",
                ),
                "RTCP · relatório de recepção",
                "BYE → 200 OK",
              ]
            : ["486 Busy Here", "ACK"]),
        ],
      );
    },
  ),
  lab(
    "Latência, jitter e perda",
    [3550],
    "Doze pacotes são emitidos a cada 20 ms. O atraso adicional alterna entre zero e o jitter selecionado. Cada aplicação tem um limite didático de reprodução e descarta chegadas tardias.",
    "Atraso base (× 10 ms)",
    [
      "Aplicação|Voz · 90 ms|Vídeo · 150 ms|Interativa · 60 ms",
      "Jitter adicional|0 ms|40 ms|80 ms",
      "Perda|Nenhuma|A cada 4 pacotes",
    ],
    "Escolha voz, jitter de 80 ms e perda a cada quatro pacotes.",
    "Quantos pacotes chegam a tempo?",
    (t, [app, j, l]) => {
      const budget = [90, 150, 60][app],
        a = seq(12).map((i) => 10 * t + (i % 2) * j * 40),
        lost = (i: number) => l && i % 4 === 3,
        n = a.filter((v, i) => !lost(i) && v <= budget).length;
      return result(
        n,
        [
          ["Úteis", n],
          ["Perdidos", 3 * l],
          ["Tardios", 12 - n - 3 * l],
        ],
        a.map(
          (v, i) =>
            "Pacote " +
            (i + 1) +
            " · " +
            (lost(i)
              ? "perdido"
              : v + " ms · " + (v <= budget ? "reproduzido" : "tardio")),
        ),
        [
          ["Atraso previsto (ms)", a],
          ["Limite (ms)", a.map(() => budget)],
        ],
      );
    },
  ),
  lab(
    "Streaming adaptativo",
    [8216],
    "Cada segmento representa dois segundos de vídeo. O player começa com dois segundos em buffer e seleciona a maior taxa disponível até 80% da capacidade, respeitando o mínimo de 1 Mbps.",
    "Enlace (Mbps)",
    ["Modo|Fixo em 6 Mbps|Adaptativo", "Cenário|Estável|Queda à metade"],
    "Ative o modo adaptativo com queda à metade nos segmentos 4 a 6.",
    "Qual taxa em Mbps foi escolhida para o segmento 5?",
    (t, [adaptive, drop]) => {
      let buf = 2,
        stall = 0;
      const cap = seq(9).map((i) => (drop && i >= 3 && i < 6 ? t / 2 : t)),
        rates = cap.map((c) =>
          adaptive ? ([6, 4, 2, 1].find((v) => v <= 0.8 * c) ?? 1) : 6,
        );
      const buffer = cap.map((c, i) => {
        const elapsed = (2 * rates[i]) / c;
        stall += Math.max(0, elapsed - buf);
        buf = Math.max(0, buf - elapsed) + 2;
        return +buf.toFixed(2);
      });
      return result(
        rates[4],
        [
          ["Buffer final", buffer[8] + " s"],
          ["Pausas", stall.toFixed(1) + " s"],
          ["Taxa mínima", Math.min(...rates) + " Mbps"],
        ],
        cap.map(
          (c, i) =>
            "Segmento " +
            (i + 1) +
            " · enlace " +
            c +
            " Mbps · vídeo " +
            rates[i] +
            " Mbps · buffer " +
            buffer[i] +
            " s",
        ),
        [
          ["Enlace (Mbps)", cap],
          ["Vídeo (Mbps)", rates],
          ["Buffer (s)", buffer],
        ],
      );
    },
  ),
  lab(
    "Qualidade de serviço",
    [2474, 3246, 2597],
    "Em cada intervalo de 10 ms chegam 140 pacotes de 1250 bytes. Após o atendimento do intervalo, até 80 pacotes por classe aguardam o próximo intervalo. FIFO segue a chegada intercalada. Com prioridade estrita, EF precede AF41 e depois BE. Pacotes ainda na fila não contam como descartados.",
    "Carga de voz (Mbps)",
    [
      "Enlace (Mbps)|20|30|40|50|60|70|80|90|100|110|120|130|140|150|160|170|180",
      "Política|FIFO|Prioridade estrita",
      "Voz|BE · 0|EF · 46|AF41 · 34",
      "Vídeo|BE · 0|EF · 46|AF41 · 34",
      "Dados|BE · 0|EF · 46|AF41 · 34",
    ],
    "Use enlace de 80 Mbps, prioridade estrita, voz EF, vídeo AF41 e dados BE.",
    "Quantos pacotes de voz foram transmitidos em dez intervalos?",
    qos,
  ),
  lab(
    "Shaping e policing",
    [2475],
    "O enlace permite dez pacotes por intervalo, sem créditos acumulados. Policing descarta o excedente imediatamente. Shaping retém até 20 pacotes para os próximos intervalos.",
    "Tamanho da rajada (× 5)",
    [
      "Padrão|Rajada única|Duas rajadas",
      "Fila do shaper|10 pacotes|20 pacotes",
    ],
    "Simule duas rajadas e buffer de 20 pacotes.",
    "Quantos pacotes extras o shaping entrega em relação ao policing?",
    (t, [twice, b]) => {
      const a = [5 * t, 0, 0, twice ? 5 * t : 0, 0, 0],
        p = a.map((v) => Math.min(10, v));
      let q = 0;
      const s = a.map((v) => {
          const n = Math.min(10, v + q);
          q = Math.min(10 + 10 * b, q + v - n);
          return n;
        }),
        sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
      return result(
        sum(s) - sum(p),
        [
          ["Entrada", sum(a)],
          ["Shaping", sum(s)],
          ["Policing", sum(p)],
        ],
        a.map(
          (v, i) =>
            "Intervalo " +
            (i + 1) +
            " · entrada " +
            v +
            " · shaping " +
            s[i] +
            " · policing " +
            p[i],
        ),
        [
          ["Entrada", a],
          ["Shaping", s],
          ["Policing", p],
        ],
      );
    },
  ),
  lab(
    "WebRTC",
    [8825, 8445, 8489, 8656],
    "A sinalização troca oferta, resposta e candidatos. STUN ajuda a descobrir o endereço reflexivo. ICE testa caminhos e pode escolher um relay TURN. A mídia utiliza DTLS-SRTP.",
    "Sessões",
    ["Caminho direto|Disponível|Bloqueado", "TURN|Desativado|Disponível"],
    "Bloqueie o caminho direto e disponibilize TURN.",
    "Quantas sessões precisam de relay?",
    (t, [blocked, turn]) => {
      const n = blocked * turn * t,
        ok = !blocked || turn;
      return result(
        n,
        [
          ["Diretas", blocked ? 0 : t],
          ["Via TURN", n],
          ["Sem conexão", ok ? 0 : t],
        ],
        [
          "Sinalização · oferta e resposta SDP",
          "STUN · descobrir candidato reflexivo",
          turn ? "TURN · obter candidato relay" : "Sem candidato relay",
          "ICE · " +
            (!blocked
              ? "par direto aprovado"
              : turn
                ? "selecionar relay"
                : "nenhum par viável"),
          ok ? "DTLS → SRTP · mídia protegida" : "Falha na conexão",
        ],
      );
    },
  ),
  lab(
    "Criptografia simétrica",
    [5116, 9106],
    "AES-GCM combina cifra e autenticação. Cada execução gera uma chave nova e nonce aleatório de 96 bits. Compare com AES-CTR, que sozinho não autentica o conteúdo. Use somente mensagens didáticas.",
    "Repetições do texto",
    ["Modo|AES-CTR|AES-GCM", "Leitura|Chave correta|Outra chave"],
    "Escolha AES-GCM e recupere o texto com a chave correta. Execute a operação local.",
    "Quantos bytes de autenticação foram adicionados?",
    (t, [mode, bad], s) =>
      result(
        mode * 16,
        [
          ["Modo", mode ? "GCM" : "CTR"],
          ["Dados", new TextEncoder().encode(s.repeat(t)).length + " B"],
          ["Tag", mode * 16 + " B"],
        ],
        [
          "Gerar chave AES de 256 bits",
          mode ? "Nonce novo de 12 bytes" : "Contador inicial de 16 bytes",
          "Cifrar " + t + " cópias do texto",
          bad
            ? mode
              ? "Outra chave · autenticação falha"
              : "Outra chave · sem verificação de integridade"
            : "Decifrar com a mesma chave",
        ],
      ),
  ),
  lab(
    "Criptografia assimétrica",
    [8017],
    "RSA-OAEP cifra uma mensagem curta com a chave pública. Somente a chave privada correspondente deve recuperá-la. Os pares são temporários e não são gravados.",
    "Identificador do destinatário",
    ["Chave privada|Outro destinatário|Destinatário correto"],
    "Cifre para o destinatário indicado e recupere com a chave privada correspondente.",
    "Quantos bytes tem o bloco cifrado?",
    (t, [ok]) =>
      result(
        256,
        [
          ["Destinatário", "Aluno " + t],
          ["Módulo", "2048 bits"],
          ["Bloco", "256 B"],
        ],
        [
          "Gerar par RSA para aluno " + t,
          "Cifrar com chave pública e OAEP/SHA-256",
          ok
            ? "Chave privada correspondente · recuperar"
            : "Outro par · falha de decifração",
        ],
      ),
  ),
  lab(
    "Funções hash",
    [6234],
    "O hash SHA-256 resume uma mensagem em 256 bits. Compare as duas saídas e conte os bits modificados. O resultado depende do conteúdo.",
    "Sufixo numérico",
    ["Alteração|Nenhuma|Adicionar um ponto"],
    "Adicione um ponto à mensagem com sufixo e compare os dois hashes.",
    "Quantos bits mudaram entre os hashes?",
    (t, [change], s) =>
      result(
        0,
        [
          ["Algoritmo", "SHA-256"],
          ["Bits por resumo", 256],
        ],
        [
          "Original · " + s + t,
          "Comparação · " + s + t + (change ? "." : ""),
          "Calcular a distância de Hamming",
        ],
      ),
  ),
  lab(
    "Assinaturas digitais",
    [6979, 5480],
    "A chave privada assina e a pública verifica. Aqui ECDSA P-256 com SHA-256 protege a integridade de um documento. O conteúdo continua legível.",
    "Versão do documento",
    ["Verificação|Original|Documento alterado"],
    "Assine o documento original e tente validar a versão alterada.",
    "Quantas das duas verificações passaram?",
    (t, [alter]) =>
      result(
        2 - alter,
        [
          ["Versão", t],
          ["Verificações", 2],
        ],
        [
          "Gerar par ECDSA",
          "Assinar o documento v" + t,
          "Verificar o original",
          alter
            ? "Verificar depois de acrescentar um ponto"
            : "Verificar o mesmo texto novamente",
        ],
      ),
  ),
  lab(
    "Diffie-Hellman",
    [7748, 8422],
    "Na variante ECDH, cada lado combina sua chave privada com a pública do par. Compare impressões digitais dos resultados. A troca sozinha não comprova a identidade dos participantes.",
    "Sessões independentes",
    ["Par de Bruno|Outra chave pública|Chave de Ana"],
    "Execute as sessões com as chaves públicas correspondentes.",
    "Quantas sessões resultaram em segredos iguais?",
    (t, [ok]) =>
      result(
        t * ok,
        [
          ["Curva", "P-256"],
          ["Sessões", t],
        ],
        [
          "Gerar pares efêmeros de Ana e Bruno",
          "Trocar apenas as chaves públicas",
          ...seq(t).map(
            (i) => "Sessão " + (i + 1) + " · comparar os resumos dos segredos",
          ),
        ],
      ),
  ),
  lab(
    "PKI e certificados",
    [5280, 9525],
    "Uma autoridade intermediária emite o certificado de servidor. A validação depende de âncora confiável, cadeia completa, identidade, prazo e revogação. Os certificados desta bancada são fictícios.",
    "Certificados emitidos",
    [
      "Raiz|Desconhecida|Confiável",
      "Intermediária|Ausente|Instalada",
      "Identidade|Nome divergente|Nome correto",
      "Validade|Expirado|No prazo",
      "Revogação|Nenhuma|Revogar o primeiro",
    ],
    "Monte a cadeia confiável com nomes corretos e certificados no prazo. Revogue o primeiro certificado.",
    "Quantos certificados continuam válidos?",
    (t, [r, i, h, v, rev]) => {
      const n = r * i * h * v * (t - rev);
      return result(
        n,
        [
          ["Emitidos", t],
          ["Aceitos", n],
          ["Recusados", t - n],
        ],
        [
          "AC raiz · " + (r ? "confiável" : "desconhecida"),
          "AC intermediária · " + (i ? "presente" : "ausente"),
          ...seq(t).map(
            (k) =>
              "Serial " +
              (k + 1) +
              " · srv" +
              (k + 1) +
              ".test · " +
              (!r || !i
                ? "cadeia incompleta"
                : !h
                  ? "SAN incorreto"
                  : !v
                    ? "expirado"
                    : rev && !k
                      ? "revogado"
                      : "válido"),
          ),
        ],
      );
    },
  ),
  lab(
    "TLS 1.2 e TLS 1.3",
    [5246, 8446],
    "Compare handshakes completos com ECDHE e autenticação do servidor. As setas agrupam mensagens por voo. TLS 1.3 cifra as mensagens de handshake após ServerHello. Não há retomada ou 0-RTT nesta bancada.",
    "RTT (× 10 ms)",
    [
      "Versão|TLS 1.2|TLS 1.3",
      "Certificado|Inválido|Válido",
      "Grupo comum|Não|Sim",
    ],
    "Complete o handshake TLS 1.3 com identidade válida e grupo em comum.",
    "Quantos ms até o cliente poder enviar dados, sem contar TCP?",
    (t, [version, cert, group]) => {
      const n = t * 10 * (2 - version) * cert * group,
        events = [
          version
            ? "Cliente → Servidor · ClientHello, versões e key_share"
            : "Cliente → Servidor · ClientHello e grupos",
        ];
      if (!group) events.push("Servidor → Cliente · alerta handshake_failure");
      else {
        events.push(
          version
            ? "Servidor → Cliente · ServerHello e key_share · derivar chaves de handshake"
            : "Servidor → Cliente · ServerHello, Certificate, ServerKeyExchange e ServerHelloDone",
        );
        if (version)
          events.push(
            "Servidor → Cliente · EncryptedExtensions, Certificate, CertificateVerify e Finished protegidos",
          );
        if (!cert)
          events.push("Cliente · certificado rejeitado, conexão encerrada");
        else {
          events.push(
            "Cliente · validar cadeia, identidade e assinatura",
            version
              ? "Cliente → Servidor · Finished"
              : "Cliente → Servidor · ClientKeyExchange, ChangeCipherSpec e Finished",
          );
          if (!version)
            events.push("Servidor → Cliente · ChangeCipherSpec e Finished");
          events.push(
            "Cliente → Servidor · dados protegidos com chaves de aplicação",
          );
        }
      }
      return result(
        n,
        [
          ["RTT", t * 10 + " ms"],
          ["Acordo", group ? "ECDHE" : "Falha"],
          ["Espera", n ? n + " ms" : "Abortado"],
        ],
        events,
      );
    },
  ),
  lab(
    "Autenticação e intermediário",
    [8446, 9525],
    "Em um cenário inteiramente virtual, um intermediário apresenta uma identidade não confiável. Verifique como a autenticação do servidor muda a decisão do cliente.",
    "Tentativas de conexão",
    [
      "Cenário|Servidor legítimo|Intermediário fictício",
      "Validação|Sem autenticação|Validar identidade",
    ],
    "Simule a presença do intermediário e exija validação da identidade.",
    "Quantas conexões são recusadas?",
    (t, [fake, verify]) =>
      result(
        t * fake * verify,
        [
          ["Recusadas", t * fake * verify],
          ["Expostas", t * fake * (1 - verify)],
        ],
        [
          "Cliente solicita campus.test",
          fake
            ? "Cadeia apresentada por entidade desconhecida"
            : "Cadeia legítima",
          verify ? "Validar nome e cadeia" : "Identidade não verificada",
          fake && verify
            ? "Interromper antes de enviar conteúdo"
            : fake
              ? "Alerta · sessão com entidade incorreta"
              : verify
                ? "Canal autenticado"
                : "Servidor legítimo, identidade não verificada",
        ],
      ),
  ),
  lab(
    "Firewall e ACLs",
    [2979, 1918],
    "A primeira regra compatível decide. A regra de serviço compara origem, destino, protocolo e porta. A regra geral bloqueia a entrada de Internet na DMZ. A política padrão trata o restante.",
    "Pacotes por perfil",
    [
      "Origem|Qualquer|Internet · 192.0.2.10|LAN · 10.0.0.5",
      "Destino|Qualquer|DMZ · 10.0.1.8|LAN · 10.0.0.5",
      "Protocolo|UDP|TCP",
      "Porta|53|80|443",
      "Ação do serviço|Negar|Permitir",
      "Primeira regra|Bloqueio geral|Serviço",
      "Padrão|Permitir|Negar",
    ],
    "Permita apenas HTTPS TCP da Internet para a DMZ. Priorize a regra de serviço e negue por padrão.",
    "Quantos pacotes passam no lote completo?",
    acl,
  ),
  lab(
    "Firewall com estado",
    [6092, 9293],
    "A política libera saídas e rejeita entradas sem associação. O modelo acompanha uma conexão TCP por cliente e considera inválida uma resposta sem sessão.",
    "Clientes",
    [
      "Filtro|Sem estado|Com estado",
      "Origem do retorno|Sem sessão|Sessão iniciada pela LAN",
    ],
    "Inicie conexões pela LAN e permita as respostas com inspeção de estado.",
    "Quantos retornos são permitidos?",
    (t, [state, init]) =>
      result(
        t * state * init,
        [
          ["Sessões", t * state * init],
          ["Permitidos", t * state * init],
          ["Negados", t - t * state * init],
        ],
        [
          init ? "LAN → Web · SYN · saída aceita" : "Nenhuma saída anterior",
          state
            ? init
              ? "NEW · registrar fluxo de saída"
              : "Tabela vazia"
            : "Sem tabela de fluxos",
          ...seq(t).map(
            (i) =>
              "Retorno " +
              (i + 1) +
              " · " +
              (!state
                ? "entrada negada"
                : init
                  ? "ESTABLISHED · aceitar"
                  : "INVALID · negar"),
          ),
        ],
        [],
        [
          ["Origem local", "Destino", "Estado"],
          ...seq(t).map((i) => [
            "10.0.0." + (i + 1) + ":50001",
            "192.0.2.1:443",
            state && init ? "ESTABLISHED" : "—",
          ]),
        ],
      ),
  ),
  lab(
    "IDS e IPS",
    [4765],
    "Um sensor classifica eventos sintéticos por pontuação. IDS sinaliza e IPS também bloqueia eventos no limiar ou acima dele. Um limiar menor pode aumentar falsos positivos.",
    "Limiar de alerta",
    ["Modo|IDS|IPS", "Perfil|Rotina|Anomalias simuladas"],
    "Ative IPS para o perfil com anomalias simuladas.",
    "Quantos eventos foram bloqueados?",
    (t, [mode, p]) => {
      const scores = p ? [1, 7, 2, 8, 5, 3, 9, 4] : [1, 2, 1, 3, 1, 2, 1, 2],
        n = scores.filter((v) => v >= t).length;
      return result(
        mode * n,
        [
          ["Alertas", n],
          ["Bloqueios", mode * n],
        ],
        scores.map(
          (v, i) =>
            "Evento " +
            (i + 1) +
            " · risco " +
            v +
            " · " +
            (v < t ? "normal" : mode ? "alertar e bloquear" : "alertar"),
        ),
        [
          ["Risco", scores],
          ["Limiar", scores.map(() => t)],
        ],
      );
    },
  ),
  lab(
    "VPN e IPsec",
    [4301, 4303, 7296],
    "Uma VPN pode conectar redes ou um usuário remoto. ESP em modo túnel protege o pacote interno e adiciona um cabeçalho externo. O overhead fixo desta bancada é apenas ilustrativo.",
    "Pacote interno (× 100 B)",
    [
      "Acesso|Remoto|Site a site",
      "Modo ESP|Transporte|Túnel",
      "Associação de segurança|Ausente|Ativa",
    ],
    "Conecte duas redes com ESP em túnel e associação ativa.",
    "Quantos bytes tem o pacote final com o overhead simulado?",
    (t, [site, tunnel, sa]) => {
      const n = sa * (t * 100 + 40 + 20 * tunnel);
      return result(
        n,
        [
          ["Interno", t * 100 + " B"],
          ["Final", n + " B"],
        ],
        [
          site ? "Gateway A → Gateway B" : "Cliente remoto → Gateway",
          sa ? "IKE · associação ativa" : "Sem associação · envio suspenso",
          ...(sa
            ? [
                tunnel
                  ? "IP externo 20 B | ESP 40 B | pacote IP interno protegido"
                  : "IP original | ESP 40 B | carga protegida",
                "Validar integridade e desencapsular",
              ]
            : []),
        ],
      );
    },
  ),
  lab(
    "Disponibilidade e sobrecarga",
    [4732],
    "Compare demanda agregada com os limites do enlace, do serviço e da tabela de conexões. São apenas números sintéticos. Uma proteção a montante remove parte da demanda excessiva antes do enlace.",
    "Demanda excedente (× 100)",
    [
      "Perfil|Normal|Fonte única|Distribuído",
      "Defesa|Nenhuma|Filtro a montante|Ampliar servidores",
    ],
    "Selecione sobrecarga distribuída e filtragem a montante.",
    "Quantas unidades por segundo excedem a capacidade após a filtragem?",
    (t, [profile, def]) => {
      const extra = profile ? 100 * t : 0,
        raw = 400 + extra,
        load = raw - (def === 1 ? extra * (profile === 2 ? 0.5 : 0.9) : 0),
        limits = [900, def === 2 ? 1200 : 600, 800],
        cap = Math.min(...limits);
      return result(
        Math.max(0, load - cap),
        [
          ["Demanda", raw],
          ["Após filtro", load],
          ["Atendidas", Math.min(load, cap)],
          ["Excedente", Math.max(0, load - cap)],
        ],
        [
          "Demanda legítima · 400 unidades/s",
          profile === 2
            ? "Múltiplas fontes simuladas"
            : profile
              ? "Uma fonte simulada"
              : "Operação normal",
          "Capacidades · enlace " +
            limits[0] +
            " · serviço " +
            limits[1] +
            " · tabela " +
            limits[2],
          "Primeiro gargalo · " +
            (load > cap
              ? ["enlace", "servidor", "tabela"][limits.indexOf(cap)]
              : "nenhum"),
        ],
        [
          ["Demanda", [400, raw, load, load]],
          ["Capacidade", Array(4).fill(cap)],
        ],
      );
    },
  ),
  lab(
    "Segmentação e DMZ",
    [1918, 2979],
    "Separe a camada pública da aplicação e do banco. Autorize apenas as dependências necessárias e negue o restante. Os testes representam fluxos independentes por cliente.",
    "Clientes",
    [
      "Servidor Web|LAN|DMZ",
      "Internet → Web · HTTPS|Negar|Permitir",
      "Web → Aplicação · TLS|Negar|Permitir",
      "Aplicação → Banco · SQL|Negar|Permitir",
      "Internet → Banco|Permitir|Negar",
      "Web → Banco|Permitir|Negar",
    ],
    "Publique a Web na DMZ. Libere a cadeia HTTPS, aplicação e SQL. Bloqueie os dois acessos diretos ao banco.",
    "Quantos fluxos são negados nos cinco testes por cliente?",
    (t, [dmz, a, b, c, d, e]) => {
      const rules = [a, b, c, 1 - d, 1 - e],
        n = rules.filter((r) => !r).length * t;
      return result(
        n,
        [
          ["Zona Web", dmz ? "DMZ" : "LAN"],
          ["Negados", n],
          ["Exposições", 3 - d - e - dmz],
        ],
        [
          "Internet → Web",
          "Web → Aplicação",
          "Aplicação → Banco",
          "Internet → Banco",
          "Web → Banco",
        ].map((s, i) => s + " · " + (rules[i] ? "permitido" : "negado")),
      );
    },
  ),
  lab(
    "Zero Trust e NAC",
    [3748, 2865],
    "A política exige identidade válida, segundo fator, dispositivo em conformidade e autorização para a função. NAC restringe equipamentos fora da política a uma zona de remediação.",
    "Solicitações",
    [
      "Identidade|Inválida|Verificada",
      "MFA|Ausente|Confirmado",
      "Dispositivo|Desatualizado|Conforme",
      "Papel|Visitante|Autorizado",
    ],
    "Verifique a identidade e o MFA de usuários autorizados com equipamento desatualizado.",
    "Quantas solicitações vão para remediação?",
    (t, [id, mfa, dev, role]) => {
      const n = t * id * mfa * role * (1 - dev);
      return result(
        n,
        [
          ["Remediação", n],
          ["Acesso pleno", t * id * mfa * role * dev],
          ["Negados", t * (1 - id * mfa * role)],
        ],
        [
          "Identidade válida · " + yes(id),
          "MFA · " + yes(mfa),
          "Papel autorizado · " + yes(role),
          "Dispositivo conforme · " + yes(dev),
          n
            ? "VLAN de remediação"
            : id * mfa * role
              ? "Liberar recurso autorizado"
              : "Negar acesso",
        ],
      );
    },
  ),
  lab(
    "Central de segurança",
    [5424, 4765],
    "Correlacione eventos de identidade e endpoint pela máquina em uma janela de cinco minutos. Um sinal isolado requer análise. Duas fontes concordantes justificam contenção e preservação das evidências neste exercício.",
    "Estações",
    [
      "Fontes|Identidade|Identidade e endpoint",
      "Janela|1 minuto|5 minutos",
      "Resposta|Ignorar|Isolar correlacionadas e preservar registros|Desligar toda a rede",
    ],
    "Combine as duas fontes em cinco minutos e aplique contenção seletiva.",
    "Quantas estações foram isoladas?",
    (t, [both, window, action]) => {
      const ids = seq(t),
        delta = ids.map((i) => (i % 2 ? 7 : 3)),
        alerts = delta.filter((d) => both && d <= (window ? 5 : 1)).length,
        n = action === 2 ? t : action ? alerts : 0;
      return result(
        n,
        [
          ["Eventos", t * (1 + both)],
          ["Correlações", alerts],
          ["Isoladas", n],
        ],
        ids.map(
          (i) =>
            "PC-" +
            (i + 1) +
            " · " +
            (both && delta[i] <= (window ? 5 : 1)
              ? "prioridade alta"
              : "revisar") +
            " · " +
            (action === 2 || (action && both && delta[i] <= (window ? 5 : 1))
              ? "isolada"
              : "observação"),
        ),
        [],
        [
          ["Ativo", "Identidade", "Endpoint", "Intervalo"],
          ...ids.map((i) => [
            "PC-" + (i + 1),
            "09:00 · alerta",
            both ? "09:0" + delta[i] + " · alerta" : "—",
            both ? delta[i] + " min" : "—",
          ]),
        ],
      );
    },
  ),
  lab(
    "Arquitetura corporativa segura",
    [4301, 8446, 5424],
    "Construa uma arquitetura em camadas e revise os riscos residuais. Cada critério tem o mesmo peso nesta rubrica didática. A pontuação não certifica uma infraestrutura real.",
    "Filiais",
    [
      "Acesso remoto|Aberto|VPN com MFA",
      "Web pública|LAN|DMZ",
      "Dados|Rede plana|Segmentação",
      "Identidade|Compartilhada|Individual com MFA",
      "Transporte|Aberto|TLS validado",
      "Telemetria|Local|SOC central",
      "Recuperação|Sem ensaio|Backup testado",
    ],
    "Proteja as filiais e satisfaça todos os critérios da rubrica.",
    "Quantos controles ficam implementados no total das filiais?",
    (t, v) => {
      const items = [
          "VPN com MFA",
          "Web em DMZ",
          "Segmentar dados",
          "Identidade individual e MFA",
          "Validar TLS",
          "Centralizar registros",
          "Testar restauração",
        ],
        n = v.filter(Boolean).length;
      return result(
        n * t,
        [
          ["Pontuação", Math.round((100 * n) / 7) + "%"],
          ["Controles", n * t],
          ["Pendências", t * (7 - n)],
        ],
        items.map((s, i) => (v[i] ? "Atendido · " : "Recomendação · ") + s),
        [],
        [
          ["Camada", "Projeto"],
          ["Filiais", v[0] ? "VPN → borda" : "Acesso aberto"],
          ["Internet", v[1] ? "Web → DMZ" : "Web → LAN"],
          ["Interna", v[2] ? "Aplicação → zona de dados" : "Rede única"],
          ["Operações", v[5] ? "SOC" : "Logs locais"],
        ],
      );
    },
  ),
];

function qos(t: number, [rate, priority, ...marks]: number[]) {
  const cap = 20 + 10 * rate,
    demand = [t, 40, 100 - t],
    queue: { id: number; time: number }[] = [],
    sent = [0, 0, 0],
    drops = [0, 0, 0],
    wait = [0, 0, 0],
    series: number[][] = [[], [], []],
    events: string[] = [];
  for (let time = 0; time < 10; time++) {
    const counts = seq(3).map((id) => queue.filter((p) => p.id === id).length);
    for (let j = 0; j < 100; j++)
      for (let id = 0; id < 3; id++)
        if (j < demand[id]) {
          queue.push({ id, time });
          counts[id]++;
        }
    if (priority)
      queue.sort((a, b) => [2, 0, 1][marks[a.id]] - [2, 0, 1][marks[b.id]]);
    for (const pkt of queue.splice(0, cap)) {
      sent[pkt.id]++;
      wait[pkt.id] += 10 * (time - pkt.time);
      counts[pkt.id]--;
    }
    // Só a demanda que não coube no enlace disputa o espaço de espera.
    for (let j = queue.length - 1; j >= 0; j--) {
      const id = queue[j].id;
      if (counts[id] > 80) {
        counts[id]--;
        drops[id]++;
        queue.splice(j, 1);
      }
    }
    counts.forEach((n, i) => series[i].push(n));
    events.push(
      (time + 1) * 10 +
        " ms · filas de voz, vídeo e dados · " +
        counts.join(" / "),
    );
  }
  const labels = ["Voz", "Vídeo", "Dados"];
  return result(
    sent[0],
    [
      ["Demanda", "140 Mbps"],
      ["Enlace", cap + " Mbps"],
      ["Não atendida", Math.max(0, 140 - cap) + " Mbps"],
      ["Na fila", queue.length],
    ],
    events,
    labels.map((s, i) => [s, series[i]]),
    [
      ["Classe", "TX", "Fila", "Descartes", "Espera média"],
      ...labels.map((s, i) => [
        s,
        String(sent[i]),
        String(series[i][9]),
        String(drops[i]),
        sent[i] ? (wait[i] / sent[i]).toFixed(1) + " ms" : "—",
      ]),
    ],
  );
}
function acl(
  t: number,
  [src, dst, proto, port, allow, order, policy]: number[],
) {
  const rows = [
    [1, 1, 1, 2],
    [1, 1, 1, 1],
    [1, 2, 1, 2],
    [2, 1, 0, 0],
    [2, 1, 1, 2],
  ].map(([a, b, c, d]) => {
    const match =
        (!src || src === a) && (!dst || dst === b) && proto === c && port === d,
      block = a === 1 && b === 1;
    const rule =
      match && (order || !block) ? "Serviço" : block ? "Geral" : "Padrão";
    const pass = rule === "Serviço" ? allow : rule === "Geral" ? 0 : 1 - policy;
    return [
      (a === 1 ? "Internet" : "LAN") + " → " + (b === 1 ? "DMZ" : "LAN"),
      (c ? "TCP" : "UDP") + " " + [53, 80, 443][d],
      rule,
      pass ? "Aceitar" : "Negar",
    ];
  });
  const n = rows.filter((r) => r[3] === "Aceitar").length * t;
  return result(
    n,
    [
      ["Analisados", 5 * t],
      ["Aceitos", n],
      ["Negados", 5 * t - n],
    ],
    rows.map((r) => r.join(" · ")),
    [],
    [["Caminho", "Serviço", "Regra", "Ação"], ...rows],
  );
}
export function validConfig(i: number, v: number[]) {
  const f = exercises[i].fields;
  return (
    f.length === v.length &&
    v.every((n, k) => Number.isInteger(n) && n >= 0 && n < f[k].length - 1)
  );
}
export const defaults = exercises.map((_, i) => 2 + (i % 7));
export const isCrypto = (i: number) => i >= 12 && i <= 16;
export function starting(i: number) {
  return {
    amount: 2,
    config: exercises[i].fields.map(() => 0),
    text: "RedesLAB",
    step: 0,
    answer: "",
    proof: [] as string[],
  };
}
