# RedesLAB · Revisão das aulas 01 a 12

O ambiente de validação usa um projeto Docker temporário com prefixo `redeslab-check-`, na porta 8098. Os testes usam contas, turmas e respostas sintéticas. O banco principal da porta 8088 permanece separado. Os comandos para repetir os testes estão no [guia de validação](docs/VALIDACAO.md).

## Como a revisão foi feita

- **Correção.** Em cada um dos 82 laboratórios, a suíte entrega uma solução para os valores de 2 a 8 do parâmetro docente. São 574 cenários, além da configuração inicial. Outra rodada entrega somente a questão correta e a conclusão, sem a prática, e verifica a nota 4. O servidor deve recusar a repetição de uma entrega encerrada.
- **Retomada.** A API grava 82 rascunhos. O Edge entra com outra sessão, abre cada bancada, confere a questão e a conclusão, testa os extremos dos controles deslizantes e salva alterações. A verificação em 360 px detecta rolagem horizontal indevida na página.
- **Entrega pelo navegador.** Uma segunda turma começa com soluções salvas pelo teste. O Edge reabre e entrega as 82 tentativas. O teste verifica a correção, os registros de entrega e os 12 certificados. Os roteiros automatizados de interação com as bancadas ficam em [tests/check.mjs](tests/check.mjs).
- **Modelos.** Os testes em arquivos CJS incluem cálculos independentes, casos-limite e exemplos de respostas incompatíveis. O teste de roteamento compara dois algoritmos com uma referência independente em 512 topologias. O teste de filas cobre 238 combinações de carga, capacidade e política.
- **Gestão.** A suíte verifica inscrição, permissões por turma, pré-requisito, datas, arquivamento, limite de tentativas, alteração de senha, gabarito oculto e revisão docente. Também verifica a importação e a leitura dos arquivos exportados em CSV e XLSX.
- **Concorrência.** O teste curto de 60 sessões cria contas, entra no sistema e realiza abertura, gravação, entrega e consulta de resultado. Testes separados fazem seis gravações concorrentes de regras e seis solicitações para abrir a mesma tentativa.

## Correções e pontos para conferência docente

| Área | Mudança | Como conferir |
| --- | --- | --- |
| Configurações | Gravações concorrentes de atividades diferentes preservam as demais regras da turma. A prévia tolera o campo de parâmetro vazio durante a digitação. | Edite um parâmetro nas atividades 12, 23 e 34. Apague o valor antes de informar outro. |
| Contas | Os limites de e-mail foram alinhados. A matrícula aceita hífen no formulário. A senha atual mantém os espaços que fazem parte dela. | Use uma conta de teste e verifique a troca de senha e a expiração das demais sessões. |
| Tentativas | Inícios simultâneos retomam a mesma tentativa. O indicador de salvamento acompanha a resposta mais recente. A tela bloqueia a edição e a entrega quando o prazo termina. | Salve um rascunho, saia da atividade e volte. Agende o encerramento e confira a mensagem de prazo. |
| Resultados | O filtro de aluno ou atividade vale também para a tabela, a contagem de erros e a média ponderada. | Compare uma nota revisada de 8,50 com outra de 10,00 de mesmo peso. Sem filtro de atividade a média é 9,25. |
| 05 · Desempenho | A correção entende vírgula e ponto e não aceita desvios de um centésimo no teste de 5 Mbps. | Para 1.000 bytes a 5 Mbps, compare 1,60 com 1,59. |
| 32 e 37 · Roteamento | O destino da rota padrão está fora da LAN de origem. A correção de PAT exige exatamente os PCs solicitados. | Teste o último IP da lista. Em PAT, troque um PC por outro fora da sequência. |
| 45 · Portas | O campo da porta acompanha o valor efetivo ao limpar a bancada. | Edite a porta antes de abrir conversas e pressione **Limpar conversas**. |
| 48 a 51 · DNS e Web | A zona reconhece IPv6 equivalente por extenso. Host aceita diferenças de caixa. O comparador conta apenas conexões utilizadas. A CDN corrige pela sequência dos eventos. | Compare os dois formatos de IPv6 e configure dois recursos com quatro conexões HTTP/1.1 disponíveis. |
| 63 · QoS | A capacidade do buffer limita o que espera pelo próximo intervalo. | Com demanda de 140 Mbps e enlace de 180 Mbps, não deve sobrar fila nem haver descarte. Reduza a capacidade e compare as classes. |
| 73 · Autenticação | O simulador distingue servidor legítimo de identidade efetivamente validada. | Selecione o servidor legítimo sem validação. A mensagem não deve afirmar que houve autenticação. |

## Alcance dos resultados

A revisão exercita os 82 laboratórios, sem enumerar todas as combinações livres de cada controle. A largura móvel foi verificada em navegador de desktop. O ensaio local de 60 sessões não mede uma aula inteira no servidor dedicado. As chaves privadas da Aula 11 continuam temporárias. Use texto fictício, pois os resultados das atividades podem ficar no histórico.

A correção é aplicada às novas entregas. Esta revisão não altera notas já gravadas. A restauração foi exercitada em um banco separado de testes com 7.943 tentativas sintéticas. Não foi necessário substituir o banco em uso.
