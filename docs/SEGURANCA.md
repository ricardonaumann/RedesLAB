# Segurança do RedesLAB

## Escopo da revisão

A revisão abrangeu autenticação e sessões, permissões de alunos e professores, configuração do PostgreSQL e do Docker, respostas HTTP, planilhas e dependências npm. Os testes de integração usaram projetos Docker temporários, contas sintéticas, senhas aleatórias e volumes separados. O ambiente principal não participou dos testes.

## O que mudou

| Área | Condição anterior | Correção |
| --- | --- | --- |
| PostgreSQL | A API utilizava a conta administrativa do banco. | O serviço temporário `setup` prepara o esquema e a primeira conta. A API conecta como `redeslab_api`, com permissões por tabela. A senha fica em um volume montado somente para leitura na API. |
| Contêineres | O servidor web e o banco compartilhavam a rede padrão do projeto. | O banco usa uma rede interna separada. A API usa sistema de arquivos somente para leitura, com área temporária em memória. A API e o preparador executam sem capacidades adicionais do Linux. |
| Login | Havia um limite por origem compartilhado entre cadastro e login. Contas inexistentes não passavam por Argon2. | A API separa os limites por origem, limita falhas por identificador normalizado e realiza a verificação de custo equivalente para contas ausentes ou inativas. |
| Sessões e perfis | A emissão de sessão e a redefinição de senha podiam ocorrer em paralelo. Qualquer perfil diferente de aluno entrava no fluxo docente. | O servidor revalida a conta sob bloqueio de linha ao criar a sessão e aceita apenas os três perfis conhecidos. A troca de senha exige a sessão ainda válida. O navegador notifica as outras abas após login e saída. |
| Inscrição | O código era conferido antes do processamento da senha. | A associação à turma exige que o código continue válido e a turma continue aberta no momento da gravação. |
| HTTP | A configuração anterior aplicava parte dos cabeçalhos apenas a respostas de sucesso. | O Nginx aplica as proteções também em respostas de erro. A API valida o contexto de origem informado pelo navegador, exige JSON e o cabeçalho do aplicativo e limita o corpo a 64 KiB. Cookies usam `HttpOnly` e `SameSite=Strict`. No modo HTTPS também usam `Secure` e o prefixo `__Host-`. |
| Planilhas | A importação não verificava o tamanho antes da leitura. O tratamento do CSV cobria somente alguns caracteres na primeira posição. | A importação aceita até 2 MiB e 500 alunos. O leitor confere os tamanhos declarados no XLSX antes da expansão. O CSV trata também espaços e caracteres de controle antes de marcadores de fórmula. Prefira XLSX para abrir resultados em uma planilha. |
| Dependências | O npm reportou seis alertas altos e seis moderados, incluindo dependências indiretas. | A aplicação substituiu ExcelJS e fixou versões corrigidas de `effect` e `deepmerge-ts` para a configuração do Prisma. A auditoria final não reportou alertas. Reavalie os dois ajustes de versão ao atualizar o Prisma. |

## Evidências e limites

- A compilação e os oito conjuntos de testes de modelos passaram. A validação incluiu os 82 laboratórios, 574 combinações de parâmetros, 82 verificações de entregas incompletas, retomada e entrega no Edge e um ensaio curto com 60 sessões simultâneas.
- Após a separação do banco, a suíte repetiu as verificações da API, as 60 sessões, o fluxo docente no Edge, a importação e exportação, as permissões do PostgreSQL e a reinicialização mantendo a conta existente. Verificou os atributos dos cookies com `COOKIE_SECURE=true` em um ambiente local.
- Veja os [comandos de reprodução](VALIDACAO.md), os [testes de sessão](../tests/security.mjs) e o [executor isolado](../tests/isolated.mjs).
- O resultado do npm cobre os avisos conhecidos para os pacotes resolvidos naquele momento. A revisão não incluiu auditoria do sistema operacional, das imagens de base, do servidor dedicado ou do certificado TLS real. O ensaio concorrente não mede capacidade sustentada.

## Atualizar uma instalação existente

1. Programe uma janela sem entregas em andamento. A alteração das redes do Docker pode recriar contêineres e interromper o acesso brevemente.
2. Faça um [backup do banco](../README.md#backup-e-restauração) e verifique a restauração em ambiente separado. Guarde o `.env` com acesso restrito. Preserve o nome do projeto Compose e o volume de dados.
3. Com a versão corrigida na pasta, execute `docker compose config --quiet` e `docker compose up -d --build`. A preparação é automática. Não é necessário alterar as senhas do arquivo nem apagar volumes.
4. Execute `docker compose ps -a`. Espere `setup` terminar com código 0 e confirme que `db`, `api` e `web` estão ativos. Se a preparação falhar, consulte `docker compose logs --tail=80 setup` antes de liberar o acesso.
5. Confira login, turmas, resultados anteriores e gravação de um rascunho de teste. Se precisar reverter, retorne à versão anterior do código e reconstrua os serviços preservando os volumes. Esta revisão mantém o esquema das tabelas.

## Antes de publicar na Internet

Use um domínio com HTTPS no proxy reverso e mantenha o encaminhamento para a porta local. Ative `COOKIE_SECURE=true`, recrie a API e valide o login pelo domínio. Restrinja o acesso ao Docker, aos backups, ao volume de credenciais e ao arquivo `.env`. Use senhas individuais e altere a senha administrativa inicial.

O Nginx interno usa o endereço do par conectado. Vários alunos podem compartilhar esse endereço. A API permite por minuto até 180 logins e 120 cadastros por origem, oito falhas por identificador de login e cinco solicitações de troca de senha por sessão. Os contadores ficam na memória da instância. Para várias réplicas ou acesso público, aplique limites também no proxy externo que conhece o IP do cliente.

Referências de implementação incluem os guias da OWASP sobre [autenticação](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [gestão de sessões](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) e [exportação CSV](https://owasp.org/www-community/attacks/CSV_Injection).
