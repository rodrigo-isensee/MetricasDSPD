---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-adr34-estavel-homolog
commit: e04e9f698e0d178a427996eee9e13362d06eb8cf
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-19
---
# Review: ADR 0034 ajustada à P-110-34 (110-ship-to-production, E2.259)

Diff lido: `f83f2af4..e04e9f69`, só `docs/architecture/adr/0034-biblioteca-publicada-no-gitdev.md` (+27 −12). Só documentação; sem código, sem teste, sem mutante.

## Conferência
- **Bate com a decisão do dono** (`DECISÃO DO DONO (2026-11-19 06:20): P-110-34`, opção B, pedido `## Decisões`): a estável sai da publicação de homologação do DevOps; a ADR se ajusta à prática; o controle de só estável na `main` do front fica dispensado.
- **Item 5 (:31-39):** estável `X.Y.Z` publicada a partir de `homolog` pelo job de homologação; `-rc.N` opcional, "não é passo exigido"; o mecanismo da E2.214 (rc obrigatório em `develop`/`homolog`, job na `main`, trava no `publish-homolog`) foi substituído e não há mais exigência de tirar sufixo no PR de release. A `0.1.0` deixa de ser exceção. A imutabilidade do item 4 continua (:38).
- **Item 6 (:43):** a verificação "só versão estável na `main` do front" foi retirada, com a referência à P-110-34; pré-release fixada no front segue possível.
- **Revisões (:120-134):** seção nova registra P-110-34 de 2026-11-19 com a linha da decisão, o que mudou, o texto anterior mantido como histórico (item 5, item 6, a leitura antiga), a consequência (perde-se a garantia de candidata antes da produção do front) e quando reabre. Histórico não apagado.
- **Afrouxa regra (:91):** declarado "sim", com os dois controles que saem (nenhum chegou a existir) e a decisão do dono (`R-DECISAO`); nenhum texto de `docs/regras/` nem item de `tests/config.json` sai.
- **Por que o existente não basta (:103) e Leituras (:118):** coerentes com a revisão; a leitura por publicação passou a medir job de origem diferente do de homologação e republicação, que é o que a regra nova ainda garante.
- **Nenhum documento vigente ainda exige rc dos pacotes:** `git grep -n -iE "\-rc|pré-release|pre-release|prerelease|publish-homolog" e04e9f69` e `git grep -iE "rc\.[0-9N]|versão estável|só estável|publish"`, fora de `pnpm-lock.yaml`, pedidos, briefs e reviews. As ocorrências restantes não tratam da versão dos pacotes: `docs/engineering/fluxo-homologacao.md:105,135,153,174,186` falam da tag git de release do repositório (`vX.Y.Z-rc.N` na `homolog`), um mecanismo separado que a P-110-34 não toca; `docs/alinhamentos/2026-10-12-homologacao.md:7` é ata histórica da mesma tag; o resto é coluna "Pre-Release" do BusinessMap, variável `rc` de shell ou `publishConfig`. `docs/reviews/110-adr34-publicacao.md:17` é parecer anterior, histórico. Nenhum pipeline, `package.json` nem guia exige `-rc` nos pacotes.

## Verificadores
- `forge-check docs`: rc=0 (saída no relatório ao Jarvis).
- Suíte: não se aplica a um diff só de documentação; fica para o CI do PR.
