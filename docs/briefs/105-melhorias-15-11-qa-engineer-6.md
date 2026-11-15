Agente destino: forge:qa-engineer
Pedido: 105-melhorias-15-11
Tipo: qa
Branch: feature/099-d2-motivos-sust   Base: develop   Base-sha: 204924b28627505dc6de9fcd2ad906979112a11c
Etapa: qa   Cobre: E6.4
Revisar-sha: aebccf9b99a495914904fa6553636da8be0c448c

## Objetivo
S5, S6 e S7 da Sustentação com dado real.

## Entregar
- "E6.4 (qa-engineer): QA do D2 (S5, S6, S7)." (E6.4)
- (E6.4, E6) (E1) (E2) (E3) (E4) (E5) nada aqui. D2 em aebccf9b, sobre a feature/099-d1b-dominios (PR 452, ainda fora da develop: compare com origin/feature/099-d1b-dominios): S5, S6 e S7 reais; fluxo_proc no acelerato-dominio.json (P1 = B do dono), de-para em motivos.ts (P2 = A), faixa Outro (P3 = A), foraDoFluxo no contrato e na tela, notas s5-risco-sla-sem-fonte e s7-nao-igual-vazio, duas versões de critério, AJUSTE_PRIORIDADE_COM_FONTE = true (o S3 passa a publicar ajustes). Confira as três escolhas do autor: fluxo_proc dentro do JSON do domínio (exige ac:ref-sync do dono); nota excecao-sla-sem-fonte desacoplada do interruptor; S3 sem a nota de Não igual a vazio (diga se deve ter, por consistência com o S7). Regras invioláveis do CLAUDE.md: biblioteca compartilhada, abaixo de 20 não publica, sem pessoa, Acelerato sem BusinessMap. A linha nova na tela: diga se pede revisão de UX. Mutantes: tirar o filtro de fluxo do PROC; mapear Solução Definitiva Validada para Resolução definitiva; somar Outro a naoInformado. Parecer novo docs/qa/105-d2-motivos.md. git switch --detach origin/feature/099-d2-motivos-sust. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-d2-motivos-sust; recusado: git fetch e git merge --no-edit.

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até dc12110884f23918ac263898f6f3645dd5b2d2e2409b4a39b470929e899d1295 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E1.6 (n…" · outra
- "E1.7 (n…" · outra
- "E1.8 (t…" · outra
- "E1.9 (q…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (r…" · outra
- "E3.5 (t…" · outra
- "E3.6 (q…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra
- "E6.3 (t…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/qa/105-d2-motivos.md` · espera: contém 'parecer:'
- PQ-2 (push): `git ls-remote origin refs/heads/feature/099-d2-motivos-sust` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
