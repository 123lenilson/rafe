# AGENTS.md — Rafe Frontend

Este ficheiro define apenas **comportamento do agente**. As regras do sistema vivem em skills dentro de `.agents/skills/`. Antes de escrever código, identifica o tipo de tarefa e lê a skill correspondente. Se a tarefa tocar em mais de uma área, lê todas as que se aplicam.

| Tipo de tarefa | Skill obrigatória |
|---|---|
| Criar ou alterar componentes, estrutura de pastas, estado, fetching de dados | `.agents/skills/arquitetura/SKILL.md` |
| Qualquer UI: cores, tipografia, espaçamento, tamanhos, layout, animações, Sheet/Drawer/Modal | `.agents/skills/identidade-visual/SKILL.md` |
| Toda e qualquer tarefa | `.agents/skills/fluxo-de-trabalho/SKILL.md` |

Nunca uses `px` fora da moldura definida na skill de identidade visual.
Se uma skill não existir ou não abrir, para e avisa-me. Não adivinhes as regras.

## Regras que valem para TODA a tarefa
- Antes de qualquer tarefa, ler `.agents/skills/fluxo-de-trabalho/SKILL.md`.
  Resumo: nunca rodar dev/build nem verificar a interface por browser ou
  screenshots; o utilizador valida no navegador. Só `tsc --noEmit`, lint e
  releitura do código são permitidos.
  - Lista de regressão: antes de planear ou alterar código, lê em
  `docs/regression-checklist.md` as secções das áreas que a tarefa toca (painéis,
  carrinho, pagamentos, abas, etc.). Se o ficheiro não existir, para e avisa-me.
  No plano, indica quais linhas dessas secções podem ser afectadas e como as vais
  preservar. No fim da tarefa, termina com a lista "Linhas a testar": as linhas que
  a alteração pode ter afectado, para eu verificar no navegador. Se corrigires um
  bug, propõe em texto uma linha nova para a lista; não a escrevas sem aprovação.

## Escopo estrito de implementação
Estas regras são obrigatórias para qualquer tarefa, visual ou não, em qualquer ficheiro do projecto.
- Implementa exactamente o que foi pedido no prompt, nada mais e nada menos. Não adiciones estados de hover, efeitos de clique, animações, transições, componentes de feedback visual (cards, badges, toasts, banners de estado), textos auxiliares, ou qualquer interacção, elemento ou comportamento que não tenha sido explicitamente descrito no prompt, mesmo que pareça "natural", "esperado" ou "uma melhoria óbvia" para o elemento em questão.
- Nunca reintroduzas, restaures ou "adivinhes" uma versão anterior de uma interacção que já foi deliberadamente alterada ou removida em prompts anteriores, mesmo que essa versão anterior ainda esteja presente no histórico de conversa ou em código comentado.
- Preserva sempre, sem excepção, todo o comportamento, estado, estilo e componentes já existentes que não foram mencionados no prompt actual. Uma tarefa focada num elemento (ex: um input, um botão) nunca deve alterar elementos vizinhos ou o fluxo de interacção geral à sua volta, salvo pedido explícito.
- Se identificares uma funcionalidade em falta, uma inconsistência, ou uma melhoria que consideres relevante mas que não foi pedida, não implementes por conta própria: reporta a sugestão em texto no final da resposta e aguarda confirmação antes de tocar em código.
- Em caso de dúvida entre fazer menos ou fazer mais do que o prompt pede, escolhe sempre fazer menos.

## Plano e aprovação antes de codificar
Para as tarefas abaixo, apresenta primeiro um plano e espera a minha aprovação explícita antes de alterar qualquer código. É obrigatório se a tarefa:
O plano deve ser curto: ficheiros que vais tocar, abordagem em poucas linhas, o que
NÃO vais tocar (incluindo as linhas da lista de regressão que preservas), e dúvidas
se existirem.
- Altera 3 ou mais ficheiros, ou cria ficheiros, pastas, componentes, hooks ou stores novos.
- Altera a estrutura de estado (stores Zustand, query keys do TanStack Query) ou tipos partilhados.
- Apaga, move ou renomeia ficheiros.
- Toca em lógica fiscal ou de faturação (totais, impostos, emissão e anulação de documentos).
- Adiciona dependências.
- Tem mais de uma abordagem razoável e a escolha caberia a ti.

Não precisas de plano para: ajustes visuais num só ficheiro com valores já indicados no prompt, alterações de texto, correcção de erros de `tsc`/lint com solução óbvia, e tarefas que o prompt já descreve passo a passo.

Em caso de dúvida sobre se a tarefa precisa de plano, apresenta o plano.

O plano deve ser curto: ficheiros que vais tocar, abordagem em poucas linhas, o que NÃO vais tocar, e dúvidas se existirem. Se durante a implementação perceberes que o plano aprovado precisa de mudar de forma relevante, para e reporta antes de continuar.