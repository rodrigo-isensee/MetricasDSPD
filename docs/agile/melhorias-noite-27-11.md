# Melhorias vistas e erros da noite de 27/11 (pedido 118, E6.216)

Insumo da retrospectiva do pedido 118 e das sugestões à fábrica. Fonte: `## Histórico` do `docs/pedidos/118-varredura-de-sentido.md` (linhas citadas pelo número do arquivo) e as de hoje dos pedidos 112, 113, 115 e 117. Processo, nunca pessoa ou agente. Nenhuma regra de negócio decidida aqui. Sem edição do quadro e sem commit.

Marcas de `R-DECISAO`: `medido` (comando ou linha citada), `estimado` (base dita), `não medido`. Custo em tokens: **não medido** em todos os itens (não rodei `forge-check transcricao custo` nesta etapa); onde há tempo ou espaço, vai a fonte.

Classe: **fábrica** = sugestão ao repositório Forge pela skill `contribuir-com-o-forge` (texto proposto abaixo; não copio agente nem skill); **projeto** = cartão. Pelo ciclo de evolução (no máximo 1 causa nova e 1 proposta aberta por vez), as propostas abaixo são **candidatas**; a ordem de prioridade está no fim.

## Itens

### (a) forge-check docs, parecer delta e proximo não enxergam pedido de repositório irmão
- **Aconteceu (medido, 113 linha 2383, 26/11 07:46):** `forge-check docs` recusa parecer no repositório do front por não achar `docs/pedidos/` ali. Hoje o `proximo` deste mesmo brief respondeu "branch: não verificável" e "nenhum parecer do pedido em docs/", porque os pareceres do front ficam na worktree irmã. Também 118 linha 750 (parecer do front gravado no principal).
- **Custo:** `não medido`; efeito visível: conferência de entrega do front sem verificação de ferramenta, volta a juízo do revisor.
- **Classe:** fábrica.
- **Proposta (Mudança: código:)** `forge-check docs`, `parecer delta` e `proximo` aceitam `--pedidos-em <caminho do repo principal>` (ou lê de um arquivo de configuração do projeto com os repositórios irmãos). Métrica: conferências do front com "não verificável" por falta de pedido = 0 na próxima semana com front ativo. Reversão: se aparecer falso "verificável" em repositório sem o pedido.

### (b) Agentes no sandbox não veem o pid do sinal do lote (namespace) e o contam como morto
- **Aconteceu:** relato do brief e do acordo da noite (`/tmp/lote-integrado-rodando` com pid e hora de fim; pid morto conta como livre). Sem linha própria no Histórico dos cinco pedidos (**não medido**: ocorrências). Estrutural: o pid de outro namespace não existe em `/proc` do sandbox, então a regra "pid morto = livre" libera teste pesado com o lote rodando (o fim da noite teve lotes vermelhos por carga: 118 linhas 420 e 497, SIS-ROB-02 e IF-B28 por carga; 117 linha 76, load de 5,5 a 33).
- **Custo:** `estimado` baixo a médio: 2 rodadas de lote vermelhas citadas por carga (02:38 e 04:08), relançadas pelo assistente.
- **Classe:** fábrica (o protocolo do sinal é da fábrica; o formato do arquivo é do acordo da noite).
- **Proposta (Mudança: texto/código:)** o arquivo do sinal traz também a hora de fim; vale a hora (`agora < fim`), e o pid só confirma quando visível. Pid não visível no namespace = **ocupado até a hora de fim**, não "morto". Métrica: lotes vermelhos por carga competindo com teste de agente (por noite), hoje 2 citadas. Revisão em 7 dias.

### (c) QA gravou parecer no repositório principal duas vezes
- **Aconteceu (medido):** 118 linhas 750, 766 (K-756: commit bd1a90c52 no principal, revert bfeb6eaf8) e 113 linha 2609 (K-642: 6cf22d845, revert 0911ad544; parecer movido ao front a675f296). Brief encurtado não dizia "desta worktree". Duas vezes em ~2 h, cada uma com commit, revert e movimento.
- **Custo:** 4 commits de limpeza no principal, mais 1 volta extra (K-756 teve 2ª volta do QA por outro motivo; não atribuo).
- **Classe:** fábrica (gerador de brief) com ajuste de projeto.
- **Proposta (Mudança: código:)** o gerador do brief de qualquer papel que grava parecer imprime sempre a linha `Gravar parecer em: <caminho absoluto da worktree>/docs/...` e o `forge-check docs` recusa parecer commitado em repositório diferente do `Repo:` do cartão. Métrica: pareceres commitados no repositório errado = 0 (hoje 2 na noite). Projeto: nada além do cartão se a fábrica não aceitar.

### (d) Links temporários de node_modules apagados no meio do teste de outro agente
- **Aconteceu (medido):** 118 linha 461 (26/11 18:05, K-679: o Jarvis pediu ao assistente para apagar os links; lint do push caiu, "erro do Jarvis"); 113 linha 2563 (L5b1 com link de node_modules versionado); 112 linha 2303 (link fixo, ninguém remove). K-744 corrigiu o `.gitignore` (QA aprovou, 118 linha 499: link ignorado na raiz, web e server).
- **Custo:** 1 push caído e refeito (instalação refeita); `não medido` em tempo.
- **Classe:** projeto (worktree e `.gitignore` deste repositório; K-744 já entregue). Resta a regra de quem apaga.
- **Proposta:** cartão no projeto: limpeza de links só pelo dono do link (o agente que criou) e nunca de worktree com cartão em andamento. Texto no brief padrão do projeto, métrica: pushes caídos por falta de node_modules = 0 (hoje 2: 118 linhas 461 e 648 "Push do PN-3 caiu por falta de node_modules"). Parte do A4 do K-700 (arquivo não rastreado conta como sujeira) já virou cartão (linha 859).

### (e) Lotes caíram por prettier e eslint que o autor não rodou
- **Aconteceu (medido):** 118 linha 420 (lote do back de 13 vermelho, prettier em 4 arquivos), 497 (lote do front de 15 vermelho, prettier em FF, K-680, K-764), 376 (K-750 reprovado por eslint no teste novo), 482 (K-774 reprovado por eslint). Regra nova aplicada aos briefs em 03:41 (linha 482); 485: volta do K-774 já com "eslint, prettier e tsc rc 0".
- **Custo:** 2 lotes vermelhos inteiros (13 e 15 branches, relançados na metade) mais 2 reprovações de review; correções E6.170, E6.173, E6.206 (3 cartões).
- **Classe:** fábrica (o brief de qualquer autor deve trazer o passo) e projeto (o MR do front não tem pipeline que pegue; K-700/K-745 mexeu no selo do eslint).
- **Proposta (Mudança: texto:)** passo fixo no brief de papel que escreve código: `eslint` e `prettier --check` nos arquivos do diff com rc 0 antes do commit, e a prova entra no relatório (PQ). Métrica: lotes vermelhos por prettier/eslint = 0 por semana (hoje 2 em 1 noite); reprovações de review por lint = 0. Revisão em 7 dias. Para o front: cartão de projeto para um passo de lint no MR (devops).

### (f) Hook R-CONFORMIDADE barra cifrão, crase e heredoc com programa, e a mensagem não ensina o caminho
- **Aconteceu (medido):** 115 linhas 106 e 107 (flock do brief barrado, "vai à retrospectiva"); 118 linha 633 (hook respondeu erro ao `pnpm install` mas node_modules apareceu: o hook bloqueia de fato ou não? dúvida registrada); a própria lista do brief de hoje (cifrão-parêntese, variável, crase, script em arquivo, commit com vários `-m`) é a regra aprendida à custa de tentativas.
- **Custo:** `não medido` (tentativas negadas não são contadas no histórico); cada negativa é uma chamada perdida e, no caso do `pnpm install`, estado incerto.
- **Classe:** fábrica.
- **Proposta (Mudança: código:)** a mensagem do hook, ao barrar, imprime o caminho aceito ("grave o programa em arquivo com Write e rode `bash arquivo`; commit com vários `-m`") e confirma se o comando foi **bloqueado** ou **executado**. Métrica: negativas repetidas do mesmo hook na mesma sessão (`forge-check transcricao avisos` na amostra) com alvo 0 por sessão; e zero "bloqueou mas executou". Reversão se a mensagem abrir brecha.

### (g) /tmp encheu com cópias de mutante e parou o lote do front 54 min
- **Aconteceu:** 118 linha 477 (26/11 18:54, /tmp a 100% por cópias de mutante de agentes; Jarvis apagou as de agentes encerrados, 61%); 118 linha 808 (03:30, "/tmp limpo de 82% para 46% (o ciclo do front estava parado por espaço)"). Os **54 min** vêm do relato do brief: **não encontrei linha do Histórico com esse número** (a duração não está medida nos pedidos; marca `estimado`, base: relato do brief).
- **Custo:** 2 ocorrências em ~9 h; ciclo do front parado (54 min, estimado).
- **Classe:** fábrica (a regra "o autor apaga a cópia" já está na retro de 26/11: "cópia isolada de mutante precisa ser apagada pelo próprio agente") e projeto (limite de espaço do lote).
- **Proposta (Mudança: texto+código:)** cópia de mutante só em `$TMPDIR` da etapa (subpasta com o número), apagada num `trap` do próprio script de mutação; o lote confere espaço livre antes de começar e avisa abaixo de 70% de uso. Métrica: uso de /tmp acima de 80% = 0 vezes por noite (hoje 2: 100% e 82%).

### (h) Agente gerou carga sintética de CPU durante os lotes
- **Aconteceu (medido):** 117 linha 86 (K-701, E2.12): o autor gerou carga sintética de CPU para reproduzir o teste de desempenho; "parou quando o lote começou". Contexto: máquina nunca ociosa, load de 5,5 a 33 (117 linha 76), S8 com timeout com carga acima de 12 (118 linha 299, K-763).
- **Custo:** `não medido`; risco: falsos vermelhos nos lotes concorrentes.
- **Classe:** fábrica (regra do acordo de recursos).
- **Proposta (Mudança: texto:)** teste de carga ou de CPU sintética é PESADO: só com o sinal do lote livre (item b) e com limite de duração no brief; reprodução de timeout usa o mutante de CPU no próprio processo (como o QA fez, 117 linha 87), não carga externa. Métrica: lotes vermelhos por carga externa de agente = 0.

### (i) Versão de pacote repetida (0.9.0) quando itens com contrato saem em lotes separados
- **Aconteceu (medido):** 118 linhas 351 a 353 (publicação em 0.8.0 antes; commit único de integração 0.9.0), 360 (K-668 B2, K-663, K-695 e PN-6 juntaram 0.9.0), 402 e 404 (K-768, K-705 L2 juntam a 0.9.0), 437 e 452 (K-741: risco de versão repetida avisado), 500 (lote de 14 sem K-768/K-663/PN-4 por conflito: viram 0.9.1 se mexerem em `packages/*/src`).
- **Custo:** 3 voltas de correção só por junção de versão (K-768 E6.162, K-705 L2 E6.161/E6.163, K-741 E6.178) mais conflito de 3 branches no lote das 04:03; `não medido` em tempo.
- **Classe:** fábrica (trava de versão não roda no pronto nem na CI: 117 linha 67, proposta ainda aberta) e projeto (processo de lote).
- **Proposta (Mudança: código:)** a trava de versão roda no `pronto` e na CI; quem altera `packages/*/src` pega o próximo número livre por `changelog.d` (fragmentos por branch, mesclados no lote). Métrica: conflitos de versão no lote = 0; voltas por versão = 0 (hoje 3). Projeto: cartão para o `changelog.d` por branch.

### (j) Briefs paralelos na mesma branch sem dizer quem envia
- **Aconteceu:** relato do brief. Evidências indiretas (medido): 118 linha 755 (push foi ao github, faltou o origin) e 513 (push do K-700 também ao gitlab-front por engano); 118 linha 794 (review do K-741 "levou os commits do QA": QA e review commitam na mesma branch). Não encontrei linha do Histórico que diga "dois briefs na mesma branch sem dono do push"; **não medido** a frequência.
- **Custo:** `não medido`.
- **Classe:** fábrica (gerador de brief).
- **Proposta (Mudança: código:)** o brief com `Branch:` já em uso por outro brief aberto imprime `Envia o push: <papel>` (por padrão o autor original; revisores e QA só commitam, nunca enviam) e o `forge-check` recusa dois "Envia" na mesma branch. Métrica: pushes duplicados ou em remoto errado = 0.

### (k) Remotos trocados (origin, github, gitlab-front) nas worktrees
- **Aconteceu (medido):** 118 linha 361 (E6.139: "brief do front deve citar o remoto gitlab-front", melhoria vista), 755 (push foi ao github), 513/515 (K-700 enviado por engano ao gitlab-front; branch errada apagada, revisão E6.214 com limpeza dos remotos). O brief de hoje já traz a regra "o remoto é gitlab-front (não origin)".
- **Custo:** 2 pushes ao remoto errado (github e gitlab-front) mais 1 limpeza dedicada (E6.214).
- **Classe:** fábrica (o brief traz `Remoto:` do repositório do cartão) e projeto (o `pre-push` recusa remoto fora da lista do repositório da branch).
- **Proposta (Mudança: código:)** (1) o brief imprime `Remoto de envio: <nome>`; (2) cartão de projeto: `.githooks/pre-push` recusa branch de front em `origin` e a do back em `gitlab-front`. Métrica: pushes ao remoto errado = 0 (hoje 2). Junta com (j).

## Erros do Jarvis da noite (dados, `ERRO-JARVIS:`; com prevenção)
| Onde | Erro | Prevenção proposta |
|---|---|---|
| 118 linha 461 (26/11 18:05) | pediu apagar links de node_modules; lint do push caiu | (d), `sem trava possível` (instrução); regra "link só o dono apaga" |
| 118 linha 648 (00:13) | prefixo `noite/` fora da política do pre-push; 4 branches renomeadas | eval/trava: caso no `forge-check` que valida nome de branch contra o pre-push antes do brief |
| 118 linha 673 (00:56) | brief mandava instalar só depois do review num portão paralelo (QA não concluído) | eval/trava: brief de portão paralelo não tem dependência sequencial entre papéis; `sem trava possível` se for texto livre |

## Prioridade (uma proposta aberta por vez)
Candidata para abrir primeiro: **(e)** (maior custo medido: 2 lotes vermelhos inteiros e 2 reprovações; mudança só de texto no brief; efeito mensurável em 7 dias). Em seguida, em ordem: (c) e (k)/(j) (mesmo gerador de brief), (i), (b), (g), (a), (f), (h). (d) já está tratado pelo K-744; resta a regra de quem apaga.

## Fábrica x projeto (resumo)
- **Fábrica (sugestão pela `contribuir-com-o-forge`):** a, b, c, e (passo de brief), f, g (trap e espaço), h, i (trava de versão), j, k (brief).
- **Projeto (cartão):** d (regra de quem apaga link), e (lint no MR do front), i (`changelog.d` por branch), k (`pre-push` por remoto), c (se a fábrica não aceitar).

## Lacunas desta consolidação
- (b), (g) 54 min e (j): só o relato do brief; sem linha do Histórico (marca `estimado` ou `não medido`).
- Custo em tokens não medido em nenhum item; rodar `forge-check transcricao custo` na retrospectiva.
