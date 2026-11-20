---
type: enumeration
values:
  - sssc-totvs
  - sssc-interno
  - sssc-senior
  - unifique-movel-btv
  - sssc-fluig
  - sepr-projetos
  - sepr-sssc
  - ssvo-melhorias-integrador-protheus
  - sssc-projetos
  - projeto-nova-era
  - ti-infraestrutura
  - governanca-de-ti
  - seguranca-da-informacao-governanca-de-si-e-privacidade
  - projeto-nova-era-fluig
  - sssc-infra
  - ssvo-updates
  - ssvo-servicedesk-minha-unifique
  - sepr-si
  - sssc-paytrack
  - sssc-gupy
---

## Description

Equipe de sustentação do recorte do Acelerato: todos os times do tipo DSPD - SSSC nas organizações 3 e 13 (ADR 0031, que revê a D-8). A fonte da verdade é a lista `equipe` de `docs/architecture/fontes/acelerato-dominio.json` (20 equipes, rótulo igual ao texto da origem); cada valor acima é o `slug` do rótulo, o id que a API e o filtro usam. Equipe é filtro, nunca comparação nem ranking. Os ids antigos `totvs`, `senior` e `fluig` seguem como apelido de `sssc-totvs`, `sssc-senior` e `sssc-fluig` (097 L7a).

## Responsibility

None.
