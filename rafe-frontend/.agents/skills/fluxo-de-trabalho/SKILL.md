---
name: fluxo-de-trabalho
description: Regras de verificação e fecho de qualquer tarefa no Rafe Frontend. Usar SEMPRE, em toda a tarefa (lógica, estado, componentes ou visual), antes de decidir como verificar o trabalho e ao escrever o resumo final. Define o que o agent pode e não pode rodar, e como reportar o resultado.
---

# Verificação do trabalho

O utilizador valida o resultado final (interface e comportamento) por si,
abrindo o projecto no navegador. O agent NÃO deve gastar tokens nem memória
do PC a tentar ver o resultado.

## Proibido
- Rodar `npm run dev`, `npm run build` ou qualquer servidor/processo longo
- Abrir navegador, Playwright, Puppeteer ou outra automação de browser
- Tirar screenshots ou inspecionar a interface renderizada

## Permitido (verificações leves)
- Reler o código alterado e confirmar que é coerente
- Typecheck (`tsc --noEmit`) e lint
- Testes unitários pontuais e directamente relacionados com a mudança
- Comandos git só de leitura: git diff, git diff --stat, git log, git show, git status

Se o utilizador avisar que o PC está pesado com `tsc` ou lint, deixar de os
rodar e verificar apenas relendo o código.

## Ao terminar
- Resumir o que foi alterado, ficheiro a ficheiro
- Indicar que página/rota o utilizador deve abrir para conferir
- Terminar com "Linhas a testar": as linhas de docs/regression-checklist.md que a alteração pode ter afectado, para o utilizador verificar no navegador.
- Nunca afirmar "testei visualmente" ou "confirmei no browser"
- Se algo só se confirma a correr, dizê-lo e deixar a decisão ao utilizador

# Preservar comportamento e âmbito

- Preservar o comportamento existente. Antes de alterar um componente partilhado, o plano lista os comportamentos desse componente que NÃO podem mudar (foco automático, medição de layout, animações, ordem dos itens, etc.). Ao migrar um componente para uma nova fonte de dados, muda-se só a fonte de dados; a lógica de medição, animação e foco só se altera se o plano o disser e o utilizador aprovar.
- Só se alteram os ficheiros do plano aprovado. No fim de cada tarefa, mostrar `git diff --stat` e justificar cada ficheiro. Se for preciso mexer num ficheiro fora do plano, explicar porquê antes de o alterar.
- Ao corrigir um bug, propor em texto uma linha nova para `docs/regression-checklist.md`; não a escrever sem aprovação do utilizador.
