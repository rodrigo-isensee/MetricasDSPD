Agente destino: forge:ux-designer
Pedido: 105-melhorias-15-11
Tipo: review
Branch: feature/099-d2-motivos-sust   Base: develop   Base-sha: 204924b28627505dc6de9fcd2ad906979112a11c
Etapa: review   Cobre: E6.7
Revisar-sha: 03ad3399be37e984bcd5f6abab0663485907f06a

## Objetivo
S5, S6 e S7 da Sustentação com dado real.

## Entregar
- "E6.7 (ux-designer): Revisão de UX da tela do D2 (S5, S6, S7)." (E6.7)
- (E6.7, E6) (E1) (E2) (E3) (E4) (E5) nada aqui. Revise a interface do D2 em 7b4ddb00 (web/src/features/sustentacao): a linha nova de chamados fora do fluxo do PROC (NotaForaDoFluxo), a faixa Outro separada de Não informado no S5 e no S6, as notas s5-risco-sla-sem-fonte e s7-nao-igual-vazio e os textos reescritos. A1 do review (docs/reviews/105-d2-motivos.md): a frase "de outros fluxos" também conta chamados sem fluxo e com mais de um fluxo; proponha o texto certo. Diga também o texto da nota do S3 (mesma ressalva do S7, Não igual a campo vazio). Escreva o parecer em docs/ux/105-revisao-d2.md (aprovado ou com ajustes, cada ajuste com o texto exato), com Write, sem commit: o node-backend aplica e commita.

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
- "E1.10 (n…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (r…" · outra
- "E3.5 (t…" · outra
- "E3.6 (q…" · outra
- "E3.7 (u…" · outra
- "E3.8 (t…" · outra
- "E3.9 (r…" · outra
- "E3.10 (r…" · outra
- "E3.11 (t…" · outra
- "E3.12 (q…" · outra
- "E3.13 (r…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra
- "E6.3 (t…" · outra
- "E6.4 (q…" · outra
- "E6.5 (n…" · outra
- "E6.6 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/ux/105-revisao-d2.md` · espera: contém 'parecer:'

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
