# RedesLAB · FURB

**Redes de Computadores** · Prof. Hélio Ricardo Naumann

O RedesLAB reúne **82 laboratórios interativos em 12 aulas**. Professores configuram turmas, exercícios, prazos e pesos. Alunos exploram as simulações, salvam rascunhos e entregam atividades. A plataforma registra resultados no PostgreSQL e permite revisão de notas e exportação para CSV e Excel.

[Instalação](#instalação) · [Configuração](#configuração) · [Guia das aulas](docs/GUIA.md) · [Backup e restauração](#backup-e-restauração) · [Testes](docs/VALIDACAO.md)

![Tela inicial do RedesLAB com acesso por matrícula ou e-mail](docs/login.png)

## Instalação

Instale o Git e o Docker com o comando `docker compose`. No Windows, use o Docker Desktop em modo de contêineres Linux. No Linux, instale também o OpenSSL para gerar as senhas. O Docker instala as dependências da aplicação durante a compilação. O primeiro build precisa de acesso à Internet.

Confira o ambiente e clone o projeto com uma conta autorizada no GitHub.

```sh
git --version
docker version
docker compose version
git clone https://github.com/ricardonaumann/RedesLAB.git
cd RedesLAB
```

### Windows com PowerShell

Abra o PowerShell na pasta do projeto e confira se o Docker Desktop está em execução. Inicie a aplicação e consulte o estado dos serviços.

```powershell
.\iniciar.ps1
docker compose ps
```

Se o PowerShell informar que a execução de scripts está desabilitada, abra o **Git Bash** do Git para Windows na mesma pasta e execute `sh iniciar.sh`. Essa alternativa dispensa alterações na política do Windows. Se o Git Bash estiver indisponível, siga a [configuração manual](#configuração).

### Linux ou macOS com terminal POSIX

```sh
sh iniciar.sh
docker compose ps
```

Os dois scripts criam o arquivo local `.env` com senhas aleatórias na primeira execução e preservam um arquivo existente. Também compilam e iniciam os serviços. O serviço `setup` prepara o banco, configura a conta restrita da API e termina com código 0. Confira com `docker compose ps -a`. Os serviços `db`, `api` e `web` continuam ativos.

### Primeiro acesso

1. Abra **[http://127.0.0.1:8088](http://127.0.0.1:8088)** na máquina onde o Docker está rodando.
2. Entre com a matrícula **admin** e a senha inicial do campo `ADMIN_SECRET` no arquivo local `.env`. No Windows, o comando abaixo copia somente a senha para a área de transferência.

   ```powershell
   ((Get-Content .env | Where-Object { $_ -like 'ADMIN_SECRET=*' }) -split '=',2)[1] | Set-Clipboard
   ```

3. Clique no seu nome e altere a senha. A conta inicial é criada somente quando ainda não há usuários no banco.
4. Em **Turmas e alunos**, crie uma turma. Para atribuí-la a outro professor, crie a conta docente antes de criar a turma.
5. Compartilhe o código de inscrição com os alunos. Em **Configurar atividades**, revise os parâmetros, os prazos e a exibição dos gabaritos. Por padrão, as atividades estão abertas.

> O repositório inclui regras de correção e gabaritos. Para as aulas, compartilhe com os alunos o endereço da aplicação e o código da turma. Mantenha o acesso ao código restrito à equipe responsável.

## Configuração

Para uma instalação manual, copie [`.env.example`](.env.example) para `.env` **apenas se ainda não houver esse arquivo**. Preencha os dois segredos com valores aleatórios diferentes e execute `docker compose up -d --build`. Na instalação automática, os campos opcionais usam os padrões do [Compose](compose.yaml).

| Variável | Padrão | Finalidade |
| --- | --- | --- |
| `DB_SECRET` | Obrigatória | Senha administrativa do PostgreSQL, usada por `db` e `setup`. Prefira 32 ou mais caracteres alfanuméricos, pois o valor entra na URL de conexão. |
| `ADMIN_SECRET` | Obrigatória | Senha inicial do administrador. Aceita de 10 a 128 caracteres. Alterá-la no arquivo não redefine uma conta existente. |
| `PORT` | `8088` | Porta HTTP no computador local. Para usar `8090`, defina `PORT=8090` e acesse `http://127.0.0.1:8090`. |
| `COOKIE_SECURE` | `false` | Use `true` quando o acesso dos usuários ocorrer por HTTPS. |
| `DATABASE_NAME` | `redeslab` | Banco ao qual a API se conecta. Mude somente para outro banco já criado, como uma cópia restaurada. |

Aplique alterações com `docker compose up -d`. Variáveis definidas no terminal podem prevalecer sobre o `.env`. **Não substitua `DB_SECRET` em um volume existente** sem também atualizar a senha no PostgreSQL. Guarde o `.env` separadamente dos backups e nunca publique credenciais, arquivos de alunos ou dumps.

## Serviços e persistência

| Serviço | Função | Acesso |
| --- | --- | --- |
| `web` | Nginx serve a interface React e encaminha `/api/` | `127.0.0.1:8088` por padrão |
| `api` | NestJS, Node.js 24 e Prisma processam autenticação, atividades e notas com o usuário restrito `redeslab_api` | Porta interna `3000` |
| `setup` | Aplica o esquema, configura as permissões e cria a primeira conta em um banco vazio | Somente na preparação do banco |
| `db` | PostgreSQL 16 armazena contas, turmas, tentativas e resultados | Porta interna `5432` |

O projeto do Compose se chama `redeslab-furb`. O volume `redeslab-furb_dados` guarda o banco e o volume `redeslab-furb_credencial` guarda a senha aleatória da API, montada somente para leitura na aplicação. Proteja ambos. Duas cópias da pasta no mesmo Docker usam esse mesmo projeto por padrão. Clonar o GitHub em outra máquina leva apenas o código. Para migrar turmas e notas, inicialize o destino e restaure um backup.

### Operação e atualização

| Objetivo | Comando |
| --- | --- |
| Ver o estado dos serviços | `docker compose ps` |
| Investigar falhas de inicialização | `docker compose logs --tail=100 setup api db web` |
| Pausar e retomar | `docker compose stop` e `docker compose start` |
| Remover os contêineres preservando o volume | `docker compose down` |
| Recriar os serviços após alterações no código | `docker compose up -d --build` |

**Evite `docker compose down -v`.** Essa opção remove os volumes. Antes de atualizar, faça backup, confira `git status`, execute `git pull --ff-only` e reconstrua os serviços. O `setup` aplica o esquema com `prisma db push`. Revise mudanças de esquema antes de aplicá-las em um servidor com dados reais. Para atualizar uma instalação anterior à separação de permissões, siga o [guia de segurança](docs/SEGURANCA.md).

## Backup e restauração

Faça cópias regulares fora da máquina. Os scripts não agendam backups. Execute os comandos na raiz do projeto com o serviço `db` ativo.

### Windows

```powershell
.\backup.ps1
```

O script cria um arquivo `redeslab-furb-AAAAMMDD-HHMMSS.dump`. Para restaurar uma cópia confiável, substitua o nome de exemplo pelo arquivo desejado.

```powershell
.\restaurar.ps1 -Arquivo .\nome-do-backup.dump
```

### Linux ou macOS

O exemplo usa o banco original. Se outra cópia estiver ativa, substitua `redeslab` pelo valor de `DATABASE_NAME`.

```sh
docker compose exec -T db pg_dump -U lab -Fc -d redeslab > "redeslab-$(date +%Y%m%d-%H%M%S).dump"
```

Para restaurar sem sobrescrever o banco atual, use um nome novo e o caminho do dump escolhido.

```sh
banco="copia_$(date +%Y%m%d_%H%M%S)"
docker compose exec -T db createdb -U lab "$banco" &&
  docker compose exec -T db pg_restore -U lab --no-owner -1 -d "$banco" < nome-do-backup.dump &&
  echo "$banco"
```

### Ativar a cópia

Defina `DATABASE_NAME` no `.env` com o nome da cópia restaurada e execute `docker compose up -d --force-recreate setup api`. Confira contas, turmas e resultados. Para voltar ao banco anterior, restaure o valor anterior de `DATABASE_NAME` e repita o comando. Alterações feitas em uma cópia não são sincronizadas com a outra.

## Acesso pela Internet

A configuração padrão aceita acesso apenas na máquina local. Para uso no servidor dedicado, configure o domínio e um proxy reverso com HTTPS no host, encaminhando o site e `/api/` para `127.0.0.1:8088`. Defina `COOKIE_SECURE=true`, recrie a API e confira o login pelo domínio. Mantenha o banco e a API na rede interna. Revise os limites de requisições, o acesso aos backups e a capacidade do servidor antes de liberar a turma. A Aula 11 usa Web Crypto e depende de um contexto seguro, como localhost ou HTTPS.

## Diagnóstico rápido

| Sintoma | Verificação |
| --- | --- |
| Docker não responde | Inicie o Docker e confirme se `docker version` mostra o servidor. |
| Falta `DB_SECRET` ou `ADMIN_SECRET` | Verifique se o arquivo se chama `.env` e se os dois valores estão preenchidos. Os scripts preservam arquivos existentes, mesmo incompletos. |
| Porta ocupada | Escolha outra porta no `.env` e execute `docker compose up -d web`. |
| Erro 502 ou API reiniciando | Veja os logs da API e do banco. Confira o nome do banco e as credenciais usadas na criação do volume. |
| A senha inicial não funciona | Verifique se o volume já tinha contas e use a senha atual. Evite apagar o volume para recuperar o acesso. |

## Estrutura do projeto

| Caminho | Conteúdo |
| --- | --- |
| [src/](src/) | Interface, navegação, simulações e painéis do professor |
| [server/](server/) | API, modelos de simulação e correção das entregas |
| [prisma/](prisma/) | Esquema do banco |
| [tests/](tests/) | Testes de modelos, integração, navegador e concorrência |
| [docs/](docs/) | [Guia das 12 aulas](docs/GUIA.md) e [instruções de validação](docs/VALIDACAO.md) |
| [Dockerfile](Dockerfile), [compose.yaml](compose.yaml) e [nginx.conf](nginx.conf) | Compilação e execução dos serviços |

Consulte o [relatório de revisão](REVISAO.md) para os resultados e limites dos testes. O ensaio local com 60 sessões foi breve. Os certificados são registros didáticos de participação. A plataforma não emite certificados oficiais da FURB.
