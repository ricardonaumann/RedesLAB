# Validação local

O [relatório de revisão](../REVISAO.md) descreve os cenários de teste, as correções e os limites da validação.

Execute na raiz do projeto com Node 24, npm, Docker Compose e Edge instalados. Deixe a porta local 8098 livre. O executor gera senhas descartáveis e um nome aleatório para cada projeto de teste. Não é preciso copiar o `.env` da instalação principal. As capturas ficam em `test-results/`. Ao terminar, o executor remove somente os contêineres, volumes e imagens locais do seu projeto temporário.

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
npm.cmd audit
node tests/isolated.mjs
```

O teste executa os 82 desafios via API e os 574 cenários configuráveis das aulas 01 a 12, verifica permissões e ranking e simula 60 sessões concorrentes. No Edge, verifica a interface de login, retomada e entrega, edição de regras e exportação Excel. É um teste curto local, sem garantia de desempenho sustentado no servidor futuro.

Para validar os controles de segurança, as permissões no PostgreSQL, a reinicialização, as importações e os fluxos de professor e aluno, use `node tests/isolated.mjs --quick`. A opção `--api` inclui também as 82 atividades, as variações e a concorrência, sem repetir toda a navegação das aulas. Confira o [escopo da revisão de segurança](SEGURANCA.md).
