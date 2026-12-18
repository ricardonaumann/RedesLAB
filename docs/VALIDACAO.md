# Validação local

O [relatório de revisão](../REVISAO.md) descreve os cenários de teste, as correções e os limites da validação.

Execute na raiz do projeto, com Docker em execução e um arquivo `.env` configurado. Use um terminal separado para manter a porta de teste isolada. Os testes esperam uma senha ADMIN_SECRET alfanumérica igual à senha inicial do administrador no banco de testes. Se o ambiente principal usa HTTPS ou um banco restaurado, use os valores locais padrão no ambiente de teste.

Com Node 24, npm e Edge instalados, execute os comandos abaixo em um PowerShell separado. O teste cria dados sintéticos em um projeto de teste na porta 8098. O volume de teste permanece disponível para revalidação.

```powershell
npm.cmd ci
npx.cmd prisma generate
npm.cmd run build
node tests/ethernet.cjs
node tests/radio.cjs
node tests/ip.cjs
node tests/routes.cjs
node tests/transport.cjs
node tests/web.cjs
node tests/advanced.cjs
node tests/review.cjs
$env:PORT=8098
$env:COOKIE_SECURE="false"
$env:DATABASE_NAME="redeslab"
docker compose -p redeslab-check up -d --build
Start-Sleep -Seconds 5
node tests/workflow.mjs --staff
node tests/check.mjs --resume
node tests/check.mjs --resume --deliver
node tests/check.mjs --load
docker compose -p redeslab-check down
```

O teste executa os 82 desafios via API e os 574 cenários configuráveis das aulas 01 a 12, verifica permissões e ranking e simula 60 sessões concorrentes. No Edge, verifica a interface de login, retomada e entrega, edição de regras e exportação Excel. É um teste curto local, sem garantia de desempenho sustentado no servidor futuro.
