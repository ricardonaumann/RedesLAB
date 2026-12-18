# Guia de uso e catálogo dos 82 laboratórios

[Instalação e configuração](../README.md)

## Professor

1. Em **Turmas e alunos**, informe o nome da turma com o semestre. Se necessário, o administrador pode criar professores em **Contas do sistema** e atribuir uma turma ao professor na criação. Duplique as regras de outra turma sem copiar alunos ou notas.
2. Compartilhe o código com os alunos para inscrição em **Criar conta**. Para matrícula em mais de uma turma, o administrador vincula o aluno existente. Para importar, use CSV UTF-8 ou XLSX com cabeçalho e as colunas nome, e-mail, matrícula e senha, nesta ordem. Guarde senhas temporárias com cuidado e peça aos alunos que as alterem.
3. Em **Configurar atividades**, escolha a turma e o laboratório. Personalize roteiro, questão, gabarito, parâmetro, pré-requisito, tentativas, minutos, peso e agendamento. Os horários seguem o fuso do navegador. Zero minutos e zero tentativas significam sem limite. Por padrão, os 82 laboratórios ficam abertos e o gabarito aparece após a entrega.
4. Use o menu lateral para demonstrar o experimento sem registrar notas. O ícone de monitor amplia o conteúdo. Em **Resultados**, filtre os alunos, abra a tentativa, confira os parâmetros e revise a nota. A prática vale 6 pontos e a questão 4. A conclusão é obrigatória e permite revisão docente. A tabela e a média acompanham os filtros. A média considera a melhor nota por laboratório entregue e os pesos das tentativas selecionadas. A tela consulta os resultados a cada 15 segundos. O PDF é gerado pela impressão do navegador.
5. O ranking é opcional. Quando ativado, mostra a soma das melhores notas por laboratório com pseudônimos. Arquivar a turma mantém o histórico e bloqueia novas entregas.

## Aluno

Use **Criar conta** com o código do professor e depois entre com matrícula ou e-mail. Explore sem nota quando disponível ou inicie uma tentativa. Aguarde **Salvo** antes de sair. Use uma aba por tentativa. O cronômetro continua mesmo após fechar o navegador. Ao expirar, o rascunho fica no histórico sem nota. Selecione uma alternativa e registre sua conclusão antes da entrega. Em **Meu progresso**, consulte notas, comentários, XP e registro de participação. A conclusão é registrada por aula, independentemente da nota. A Aula 01 exige cinco entregas, as aulas 02, 05, 07 e 08 exigem sete cada, as aulas 03, 04, 09 e 10 exigem seis cada, as aulas 06 e 11 exigem oito cada e a Aula 12 exige nove. Cada uma gera seu próprio certificado de participação.

## Aula 01 · Introdução às redes

| Laboratório | O que praticar |
| --- | --- |
| 01 · Encapsulamento TCP/IP | Acompanhe o conteúdo em UTF-8 da origem ao destino, camada por camada. |
| 02 · Topologias de rede | Desative nós e enlaces e verifique a conectividade da malha. |
| 03 · Circuitos e pacotes | Varie a demanda e a capacidade para comparar reserva, filas e descartes. |
| 04 · Arquitetura da Internet | Compare trânsito e ponto de troca de tráfego. |
| 05 · Desempenho de redes | Calcule os atrasos de transmissão, propagação, processamento e fila. |

## Aula 02 · Camada física e transmissão de dados

No menu **02 Camada física**, os laboratórios 06 a 12 usam as mesmas regras de entrega e revisão da primeira aula. Por padrão estão disponíveis em todas as turmas ativas. Ao ativar o pré-requisito em 06, é exigida a entrega do laboratório 05. Use **Configurar atividades** para escolher um valor de 2 a 8. A resposta numérica aceita ponto ou vírgula e arredondamento a duas casas decimais.

| Laboratório | Parâmetro configurável | Pergunta para discussão |
| --- | --- | --- |
| 06 · Sinais e ondas | Frequência em MHz | Como a velocidade do meio muda o comprimento de onda? |
| 07 · Codificação digital | Quantidade de bits 1 | Duas palavras com o mesmo número de bits 1 produzem a mesma quantidade de transições? |
| 08 · Modulação digital | Taxa em kbaud | O que acontece com a taxa de bits ao trocar BPSK por QPSK? |
| 09 · Multiplexação | Fontes simultâneas | Se uma fonte ficar ociosa, o que ocorre com sua janela em TDM fixo? |
| 10 · Ruído e capacidade | Banda em kHz | Quando aumentar os níveis deixa de melhorar o menor limite? |
| 11 · Fibra óptica | Comprimento em km | Como distinguir perda de potência de alargamento do pulso? |
| 12 · Meios de transmissão | Cenário de infraestrutura | Qual requisito exclui a alternativa mais barata? |

As formas de onda usam amostras finitas e o ruído é sintético. Os modelos de propagação, dispersão e custos são ilustrativos. Na seleção de meios, use os valores do catálogo de kits. As taxas de Nyquist e Shannon são limites de modelos distintos. Consulte as [fórmulas de telecomunicações da Loyola University Chicago](https://pld.cs.luc.edu/courses/346/sum07/formulas.html).

## Aula 03 · Camada de enlace, Ethernet e comutação

Use o menu **03 Enlace e Ethernet** para acessar os laboratórios 13 a 18. A liberação inicial segue o padrão das aulas anteriores. Para exigir a entrega de Meios de transmissão antes de Quadros Ethernet, marque **Exigir entrega anterior** na atividade 13 da turma.

| Laboratório | Parâmetro de 2 a 8 | Sugestão de demonstração |
| --- | --- | --- |
| 13 · Quadros Ethernet | Último octeto do destino | Compare cargas de 45, 46 e 47 bytes e inverta um bit no FCS. |
| 14 · Detecção de erros | Posição da primeira inversão | Inverta um bit, depois outro na mesma posição do octeto seguinte. Compare as três verificações. |
| 15 · Switch Ethernet | Total de MACs aprendidos | Envie A → B, B → A e I → A. A e I compartilham a porta 1. Compare as saídas. |
| 16 · VLANs e trunk | Identificador da VLAN para A e C | Compare uma VLAN ausente da lista permitida com portas access de VLANs diferentes. |
| 17 · Spanning Tree | Raiz S2, S3, S4, S1, S2, S3 ou S4, respectivamente | Mude a prioridade, interrompa um enlace ativo e identifique qual porta alternativa passou a encaminhar. |
| 18 · Colisões Ethernet | Atraso de propagação em µs | Registre o envio simultâneo e compare o que ocorre em B imediatamente antes da chegada do sinal de A e no instante da chegada. |

O laboratório 15 guarda até 40 envios por sequência. Limpar a tabela reinicia a sequência. No 16, mudanças invalidam o último teste de comunicação. No 17, os custos são simétricos e a simulação calcula o estado após convergência, sem a troca de BPDUs em tempo real. No 18, apenas os últimos 12 ensaios registrados são avaliados. Os tempos são idealizados. Todo o tráfego é sintético e local.

Leituras complementares · [quadro Ethernet no Wireshark](https://wiki.wireshark.org/Ethernet/), [aprendizado de MAC no Cisco IOS XE](https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/configure-mac.html) e [papéis de porta na árvore de expansão](https://www.cisco.com/c/en/us/td/docs/iosxr/cisco8000/l2vpn/78x/b-l2vpn-cg-cisco8000-78x/m-multiple-spanning-tree-protocol.pdf#page=14).

## Aula 04 · Redes locais sem fio e tecnologias de acesso

No menu **04 Redes sem fio**, selecione um laboratório entre 19 e 24. O pré-requisito da atividade 19, se habilitado, é a entrega da atividade 18. Cada turma pode ter configurações próprias em **Configurar atividades**.

| Laboratório | Parâmetro de 2 a 8 | Roteiro para projeção |
| --- | --- | --- |
| 19 · Cobertura Wi-Fi | Meta de 80% a 92%, em passos de 2 pontos percentuais | Na planta Duas salas, use o botão + para inserir o segundo AP. Compare com Escritório sem alterar as potências. Use a sonda nos cantos e ao lado das paredes. |
| 20 · Canais Wi-Fi | Potência de 12 a 18 dBm e banda alternada | Varie largura e canal central nas três redes. Observe a sobreposição de cada par em MHz. |
| 21 · Acesso com CSMA/CA | Backoff inicial de A | Ative terminais ocultos, registre um ensaio sem reserva e outro com RTS/CTS. Os dez últimos ensaios ficam na tentativa. |
| 22 · OFDMA e MU-MIMO | Quantidade de clientes | Compare uma RU com um fluxo e uma grade com várias RUs e dois fluxos. Conte as rodadas e as posições ociosas. |
| 23 · Tecnologias de acesso | Sete cenários | Compare pelo menos duas ofertas e justifique o menor custo entre as que atendem a todas as restrições. |
| 24 · Roaming Wi-Fi | Margem de troca em dB | Ajuste primeiro a política de associação e depois percorra o corredor em passos de 5 m. Alterar a política reinicia o caminho. |

O editor de cobertura admite até quatro APs e 24 paredes em uma área de 32 × 20 m. Use **Parede** e toque em dois pontos para traçar cada segmento. As plantas predefinidas substituem as paredes e preservam os APs. **Restaurar parâmetros** volta ao estado inicial. A cobertura é calculada pelo melhor sinal no centro de cada quadrícula de 1 m². O mapa usa um modelo logarítmico simplificado e um piso de ruído fixo. Os exercícios usam tráfego simulado e ofertas fictícias. Não há varredura de redes reais ou previsão para instalação profissional.

Leituras complementares · [propagação em ambientes internos](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.1238-13-202509-I%21%21PDF-E.pdf), [disputa pelo meio](https://www.cisco.com/c/dam/en/us/td/docs/wireless/controller/technotes/8-5/cisco-enterprise-mobility-design-guide-8-5.pdf#page=266), [OFDMA](https://www.cisco.com/c/en/us/td/docs/wireless/controller/9800/26-1/configuration-guide/wl-26-1-cg/ap-configuration/information-about-11ax.html) e [decisão de roaming](https://support.apple.com/en-mide/guide/deployment/dep98f116c0f/web).

## Aula 05 · Camada de rede e endereçamento IPv4 e IPv6

O menu **05 IPv4 e IPv6** reúne sete atividades. Se o pré-requisito do laboratório 25 estiver ativo, o aluno deve entregar o laboratório 24 primeiro. O parâmetro de cada desafio varia de 2 a 8 por turma.

| Laboratório | Efeito do parâmetro | Roteiro para demonstração |
| --- | --- | --- |
| 25 · Subnetting IPv4 | Prefixo /24 a /30 | Altere os bits de host e de rede. Compare as linhas de endereço, máscara e AND antes de conferir a faixa de hosts. |
| 26 · Planejamento VLSM | Demandas dos quatro setores | Clique em **Usar demandas do desafio**. Defina o início pelo último octeto e selecione o prefixo. Reorganize os blocos e verifique conflitos no mapa. |
| 27 · Cabeçalhos IP | Comprimento dos dados em centenas de bytes | Varie o TTL e observe a mudança do checksum IPv4. Compare o mesmo conteúdo com o cabeçalho IPv6. |
| 28 · Fragmentação IP | Dados em milhares de bytes | Alterne DF, IPv6 e fragmentação na origem. Compare os offsets com as posições em bytes. |
| 29 · ARP e NDP | Número do vizinho | Conclua cada consulta e use **Nova sequência** para testar o cache. Limpar o cache apaga a evidência da prática. |
| 30 · DHCP e SLAAC | Identificador de rede | Percorra todas as etapas dos três modos, finalizando em SLAAC. Compare o papel do servidor com o dos anúncios do roteador. |
| 31 · Endereçamento IPv6 | Terceiro grupo do endereço | Use **Desafio** e selecione /48. Registre o endereço canônico e a rede com o prefixo. Compare com os exemplos de endereços especiais. |

O laboratório 25 trata /31 como enlace ponto a ponto e /32 como rota individual. O VLSM usa uma LAN /24, com rede e broadcast reservados em cada sub-rede. A correção aceita planos alternativos alinhados que atendam às demandas com os blocos mínimos. Os cabeçalhos e a fragmentação usam modelos sem opções IPv4 ou extensões IPv6 adicionais. As sequências de resolução e configuração são simulações locais com vizinhos fictícios e sem perdas. O histórico guarda as 32 últimas resoluções e as 16 últimas configurações na tentativa.

Leituras complementares · [IPv4 e fragmentação](https://www.rfc-editor.org/rfc/rfc791.html), [enlaces /31](https://www.rfc-editor.org/rfc/rfc3021.html), [IPv6](https://www.rfc-editor.org/rfc/rfc8200.html), [representação canônica](https://www.rfc-editor.org/rfc/rfc5952.html), [NDP](https://www.rfc-editor.org/rfc/rfc4861.html) e [SLAAC](https://www.rfc-editor.org/rfc/rfc4862.html).

## Aula 06 · Roteamento e interconexão de redes

O menu **06 Roteamento** reúne oito laboratórios. Se o pré-requisito do 32 estiver ativo, o aluno deverá entregar a atividade 31 primeiro. O professor pode escolher um parâmetro de 2 a 8 em cada atividade, por turma.

| Laboratório | Efeito do parâmetro | Sugestão para a aula |
| --- | --- | --- |
| 32 · Encaminhamento IP | TTL inicial de 4 a 10 | Avance até R1 com dois destinos diferentes e compare os prefixos elegíveis. Depois experimente TTL 2. |
| 33 · Roteamento estático | Segundo octeto das LANs | Monte a cadeia R1–R2–R3, adicione as rotas de ida e teste antes de configurar a volta. |
| 34 · Bellman-Ford e RIP | Combinação de origem, destino e enlace em falha | Remova o enlace indicado e acompanhe a linha da origem até uma rodada sem mudanças. |
| 35 · Dijkstra e OSPF | Custo de A–B | Mantenha os outros custos originais, avance até o final e compare o caminho com o escolhido pelo RIP. |
| 36 · Políticas BGP | Preferência do terceiro vizinho | Mude a preferência e simule a presença do AS local no anúncio vencedor. |
| 37 · NAT e PAT | Quantidade de clientes | Compare o esgotamento do conjunto de dois IPs com o uso de portas externas distintas em PAT. |
| 38 · Roteamento entre VLANs | VLAN do PC A | Compare subinterfaces no trunk com SVIs e roteamento IP em switch de camada 3. |
| 39 · Multicast | Número de receptores no grupo | Inscreva os receptores, envie ao grupo e conte as cópias em cada nível. |

**Algoritmos.** O grafo tem seis nós e nove enlaces possíveis. Clique em um enlace para alternar seu estado. A versão OSPF também oferece seletores de custo. Alterar a topologia reinicia o cálculo. Em RIP, os vetores partem do conhecimento local e são trocados em rodadas síncronas. Alterar um enlace recalcula a rede do início, sem simular temporizadores. O exemplo OSPF usa uma área, custos simétricos e um único caminho para cada destino. A validação compara os dois algoritmos com Floyd-Warshall nas 512 topologias e nos 36 pares ordenados de nós.

**Limites.** O BGP considera o AS local, LOCAL_PREF e tamanho do AS_PATH. As conexões NAT/PAT e as associações multicast são fictícias. O modelo multicast usa uma árvore previamente definida, sem construir uma sessão de roteamento multicast. Nenhum laboratório desta aula modifica a rede do computador.

Referências · [encaminhamento IPv4](https://www.rfc-editor.org/rfc/rfc1812.html), [RIPv2](https://www.rfc-editor.org/rfc/rfc2453.html), [OSPFv2](https://www.rfc-editor.org/rfc/rfc2328.html), [BGP-4](https://www.rfc-editor.org/rfc/rfc4271.html), [NAT e NAPT](https://www.rfc-editor.org/rfc/rfc3022.html), [IGMPv3](https://www.rfc-editor.org/rfc/rfc3376.html) e [MLDv2](https://www.rfc-editor.org/rfc/rfc3810.html).

## Aula 07 · Camada de transporte

O menu **07 TCP, UDP e QUIC** reúne sete bancadas. O parâmetro t varia de 2 a 8 por atividade e turma. Quando o pré-requisito do laboratório 40 está ativo, é preciso entregar o 39 primeiro.

| Laboratório | Efeito do parâmetro t | O que observar |
| --- | --- | --- |
| 40 · Handshake e encerramento TCP | 100 × t bytes | Compare o ACK dos dados com o ACK do FIN. |
| 41 · Transferência confiável TCP | Perda do segmento t | Identifique o SEQ da retransmissão e compare com um atraso. |
| 42 · Janela deslizante | Capacidade de t MSS | Anuncie janela zero, leia dados e anuncie o espaço livre. |
| 43 · Congestionamento TCP | Perda na rodada t + 3 | Observe o limiar após três ACKs duplicados. |
| 44 · TCP, UDP e QUIC | Perda do bloco t | Conte as entregas na primeira passagem e compare com a recuperação. |
| 45 · Portas e sockets | t conversas TCP | Selecione o retorno QUIC na mesma porta local de uma conversa TCP. |
| 46 · Programação de sockets | Porta 8000 + t e mensagem Rede seguida de t | Construa o eco, experimente portas divergentes e encerre a conexão. |

No laboratório 44, os blocos ímpares pertencem ao fluxo A e os pares ao B. A chegada prevista do bloco i ocorre em RTT/2 + i × intervalo. A recuperação ocorre um intervalo depois do maior entre o fim da primeira passagem e a chegada prevista do bloco perdido mais um RTT. Essa regra fixa permite comparar a ordenação sob a mesma perda. O intervalo representa a disputa pelo enlace. A bancada não estima desempenho real, negociação TLS ou a evolução de congestionamento de cada protocolo.

O laboratório 43 considera a janela cheia e usa valores inteiros em MSS. Os laboratórios 45 e 46 simulam conversas e chamadas locais sem executar código do aluno ou abrir sockets na rede.

## Aula 08 · Camada de aplicação

O menu **08 DNS, Web e HTTP** inicia a Unidade IV. O professor escolhe t entre 2 e 8 por atividade e turma. As consultas, os serviços e os dados são simulados. A API da bancada não acessa turmas reais.

| Laboratório | Parâmetro | Atividade |
| --- | --- | --- |
| 47 · Resolução DNS | TTL de 10 × t segundos | Acompanhe uma consulta, repita antes de expirar e consulte de novo após a expiração. Conte as consultas externas. |
| 48 · Registros DNS | Sufixo de IP e turma t | Repare os registros da zona de exemplo e valide o conjunto. |
| 49 · Comunicação HTTP | Turma Redes seguida de t | Monte uma requisição POST e a resposta 201 com o nome enviado. |
| 50 · HTTP/1.1, HTTP/2 e HTTP/3 | Perda no recurso t | Compare os tempos e identifique o bloqueio de entrega no HTTP/2. |
| 51 · CDN e cache Web | TTL de 10 × t segundos | Compare duas bordas e conte as buscas na origem. |
| 52 · Balanceamento de carga | 2 × t requisições | Use Menos conexões e conte as requisições atendidas por A. |
| 53 · APIs REST | ID t | Crie, consulte, altere o nome, exclua e confirme a ausência do recurso. |

Na resolução DNS, a consulta completa executa as mesmas etapas do avanço manual. Apenas o registro A final entra no cache. A raiz e as delegações são fictícias. O relógio avança por comando, inclusive na CDN. Alterar o TTL inicia uma nova simulação. A validação da zona compara os valores com o formato do roteiro, sem interpretar toda a sintaxe de um arquivo DNS.

No gráfico HTTP, as conexões já estão abertas. Em HTTP/1.1 cada conexão atende um recurso por vez. Nos protocolos multiplexados, os recursos são solicitados no instante inicial e os pacotes chegam a intervalos de 5 ms depois de um RTT. A recuperação custa um RTT adicional. O modelo separa o efeito da ordenação e não mede desempenho real. O balanceador recebe uma requisição por segundo, com tempos de serviço de 8, 4 e 2 segundos para A, B e C.

## Aulas 09 a 12 · Como usar as bancadas

O parâmetro definido pelo professor varia de 2 a 8. Ajuste o controle no início da bancada para o valor solicitado. Use **Avançar** ou os botões numerados para examinar os eventos. Os indicadores mostram a previsão do cenário inteiro. **Executar cenário** leva ao último evento. Antes de entregar, deixe a simulação concluída, responda em números inteiros, marque a alternativa e explique o resultado. Alterar os parâmetros reinicia o histórico da simulação atual.

### Aula 09 · Serviços de rede

| Laboratório | Parâmetro | Experimento |
| --- | --- | --- |
| 54 · FTP, FTPS e SFTP | Arquivos | Compare os canais para controle e dados. Cada arquivo FTP usa uma conexão de dados nova. |
| 55 · Correio eletrônico | Mensagens | Acompanhe a submissão, consulta MX e entrega. Compare retenção e remoção no POP3. |
| 56 · Segurança de e-mail | Mensagens do lote | Compare SPF, DKIM e alinhamento estrito com o domínio visível. |
| 57 · LDAP | Usuários | Monte a unidade e o grupo. Selecione membros por ID e filtre os resultados. |
| 58 · SNMP | Agentes | Compare GET e SET, permissões e notificação de queda de interface. |
| 59 · Central de monitoramento | APs dependentes | Compare as 12 amostras horárias com a tabela de disponibilidade dos 26 equipamentos. |

### Aula 10 · Multimídia e QoS

| Laboratório | Parâmetro | Experimento |
| --- | --- | --- |
| 60 · VoIP | Segundos | Siga a sinalização SIP e compare RTP e RTCP. |
| 61 · Latência, jitter e perda | Atraso em dezenas de ms | Conte os pacotes úteis sob diferentes limites de reprodução. |
| 62 · Streaming | Mbps | Acompanhe o buffer e as mudanças de qualidade nos nove segmentos. |
| 63 · QoS | Demanda de voz em Mbps | Compare FIFO e prioridade estrita, com marcação por classe. |
| 64 · Shaping e policing | Rajada em grupos de cinco | Compare a entrega imediata e a regularização em seis intervalos. |
| 65 · WebRTC | Sessões | Compare o caminho direto e o relay sob diferentes condições de conectividade. |

No laboratório 63, cada intervalo de 10 ms recebe 140 pacotes de 1250 bytes, em lotes intercalados entre as três classes. Após o atendimento do intervalo, a fila retém até 80 pacotes por classe e descarta o excesso. Os pacotes aceitos são atendidos por ordem de chegada dentro da prioridade. A tabela separa espera média dos pacotes transmitidos, fila residual e descarte. O modelo não esvazia a fila após o décimo intervalo.

### Aula 11 · Criptografia e TLS

Use **Executar operação** nos laboratórios 66 a 70. A [Web Crypto API](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto) roda em localhost ou HTTPS. Use exclusivamente texto fictício. Texto e resultados exibidos fazem parte da tentativa. Chaves privadas, chaves AES e segredos ECDH brutos não são enviados ao servidor. Ao executar de novo, os pares de chaves e os valores aleatórios são renovados.

| Laboratório | Parâmetro | Experimento |
| --- | --- | --- |
| 66 · AES | Repetições | Compare CTR e GCM com chave correta ou diferente. |
| 67 · RSA-OAEP | ID do destinatário | Recupere uma mensagem curta e compare com o uso de outra chave. |
| 68 · SHA-256 | Sufixo | Conte os bits diferentes depois de acrescentar um ponto. |
| 69 · ECDSA | Versão | Verifique a assinatura antes e depois de alterar a mensagem. |
| 70 · ECDH | Sessões | Compare impressões digitais dos segredos em P-256. |
| 71 · PKI | Certificados fictícios | Construa a cadeia e teste nome, validade e revogação. |
| 72 · TLS | RTT em dezenas de ms | Compare os voos do handshake completo em TLS 1.2 e 1.3. |
| 73 · Intermediário | Conexões | Compare a decisão de autenticação com identidade legítima ou fictícia. |

O servidor recalcula os hashes da atividade 68 e verifica a assinatura da atividade 69 com a chave pública recebida. Em AES, RSA e ECDH confere a estrutura e a consistência dos resultados enviados. A avaliação não comprova a autoria ou a execução individual das operações.

### Aula 12 · Segurança de redes

As bancadas usam eventos sintéticos, sem gerar tráfego ou alterar regras reais.

| Laboratório | Parâmetro | Experimento |
| --- | --- | --- |
| 74 · Firewall e ACLs | Pacotes por perfil | Compare a primeira regra compatível em cinco perfis. |
| 75 · Firewall com estado | Clientes | Inspecione a tabela antes de permitir tráfego de retorno. |
| 76 · IDS e IPS | Limiar | Compare a detecção e o bloqueio. |
| 77 · VPN | Centenas de bytes | Compare os cabeçalhos do transporte e do túnel ESP. |
| 78 · Disponibilidade | Centenas de unidades por segundo | Compare a pressão sobre enlace, serviço e tabela de conexões. |
| 79 · DMZ | Clientes | Configure cinco caminhos entre as zonas. |
| 80 · Zero Trust e NAC | Solicitações | Combine identidade, dispositivo, função e MFA. |
| 81 · SOC | Estações | Correlacione identidade e endpoint por horário e ativo. |
| 82 · Arquitetura | Filiais | Revise sete decisões por filial e examine as recomendações. |
