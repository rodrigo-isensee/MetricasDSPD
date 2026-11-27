---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: docs/113-k731-desenho
commit: 2a135ec9963c9520078a8f531bed06db4424748d
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Review: 113-como-ler-para-leigos, E18.437 e revalidação na E6.355 do pedido 118 (desenho do K-731, projeto no Estratégico)

Objeto: `docs/architecture/113-k731-projeto-estrategico.md`. Fiz o commit dele com a autoria do arquiteto (`c3b9e9987` na branch `docs/113-k731-desenho`, sha256 do arquivo `de53b593c541265170c526be49a26d1d066f638f37c3076655c4be87721dc727`) e depois juntei a `develop` atual, o que dá o head `2a135ec99`. É um review de desenho, só de leitura: não há código, então não há suíte nem mutante para citar. A regra é a decisão do dono P-K668-FL3 = 1a (2026-11-26 16:41), e este review não a discute.

## Parecer
**Aprovado.** A 1.ª rodada (2026-11-26, sobre o sha256 `de21c3a2…`, worktree `k695`) reprovou só pelo A1. Esta rodada lê só o que mudou para responder a ele e aos três recomendados.

## Revalidação (delta lido)
- **A1, fechado.** Antes a Q-3 contava todo card projeto, sem a janela do E1. Agora ela tem três partes. A Q-3a pega a amostra do E1 da própria biblioteca (`GET /metricas/E1` com `12s`), sem cálculo próprio (T2.5). A Q-3b conta só essa lista, com a última versão da staging, como o B1. A Q-3c dá o total sem janela. Conferi no código que `12s` vai de hoje − 83 dias a hoje (`packages/metricas/src/core/series.ts:28-29`) e que a janela móvel tem 84 dias (`core/janela.ts:20`), então os `pontos` são a amostra da janela. O resultado que o dono trouxe do pod está registrado nas linhas 5, 15 e na tabela da seção 4: Q-3b dá 52 e Q-3c dá 461, todos do tipo Projeto no quadro 35. Nenhum card sai, o E1 segue com 52 (acima de 20) e o oráculo da seção 4 agora tem com o que conferir.
- **A2, fechado.** O risco agora cita o E1 e a referência P85 do E9. A contagem do E9 e o E5 ficam de fora (seção 2 e tabela da seção 5).
- **A3, fechado.** O K-695 e o B1 já estão na develop. Os três pacotes estão em 0.9.2 no head (conferido nos `packages/*/package.json`). Quem decide se a versão sobe é o `node-backend`, no head do C2, e escreve a escolha no PR.
- **A4, fechado.** A seção 3 e o oráculo dizem que o `vigente_de` da versão em `dim_card_versao` não é a data do critério.
- `pnpm run docs:check` no head `2a135ec99`: `docs:check: ok (2334 páginas Markdown, 71 métricas, 2 eventos).`
- ci: pendente. A branch só tem documentação, e o CI do PR roda o `docs:check`, que tem de estar verde no head enviado antes do merge.

## Achados
- A5 (recomendado) docs/architecture/113-k731-projeto-estrategico.md:92 · A Q-3b e a Q-3c usam o esquema `bm.`, mas o esquema real é `dspd_bm` (`server/src/plataforma/db/esquemas.ts:12`). O oráculo manda rodar a Q-3c de novo no dia do QA. Trocar para `dspd_bm.` na consulta.
- A6 (recomendado) docs/architecture/113-k731-projeto-estrategico.md:66 · Desde o K-791 (já na develop), o `carregarReferencia` lê `nome` em `ref_tipo_card` (`projetor.ts:94`, `LinhaTipo`). O C1 pode tirar o `tipoProjeto` de `ref.tipos` sem fazer outra consulta. A linha 69 cita o `dentro` em 369-372, que hoje está em `normalizador.ts:380`.
