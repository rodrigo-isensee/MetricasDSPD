Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.102

## Objetivo
Desenho do lote 3 corrigido com o review.

## Entregar
- "E2.102 (software-architect): volta do desenho do lote 3 com o parecer docs/reviews/110-lote3-desenho.md: A1 uma branch e um PR por fatia (F0 primeiro), A4 teste do F6 a partir de 2019-02-17, e os recomendados A2, A3, A5, A6 e A8 no texto." (E2.102)
- (E2.102, E2) (E1) nada aqui. (E2) Só com Edit em docs/architecture/110-lote3-jobs.md, cumpra o parecer docs/reviews/110-lote3-desenho.md: A1 bloqueante, uma branch e um PR por fatia (F0 na develop primeiro; teto de 150 linhas e um comportamento por item), no lugar da branch única; A4 bloqueante, o teste do F6 compara hojeEmBrasilia com Date.now() menos 3 horas a partir de 2019-02-17 (fim do último horário de verão), não de 2019; e incorpore os recomendados A2 (saída no SIGTERM, outbox do BusinessMap no sinal, job com node direto), A3 (trava só da projeção sem aninhar na do coletor), A5 (max: 1 sai 1 depois de 5 s; a correção para max: 2 fica), A6 (fallback do F3 fora do corte, servidor HTTP local no teste), A8 (teste pg do F0 com laço e prazo); o A7 (saída 143 e o alerta do systemd) vai como nota para a ficha do DevOps. Sem apagar o histórico do documento. Write/Edit, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d906573577b16e1c9a224b54ddbbae35a9dde6fc4c74e0ae194f78e9ab83b208 (33 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033, ADR 0003

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"
- "E2.23"
- "E2.24"
- "E2.25"
- "E2.26"
- "E2.27"
- "E2.28"
- "E2.29"
- "E2.30"
- "E2.31"
- "E2.32"
- "E2.33"
- "E2.34"
- "E2.35"
- "E2.36"
- "E2.37"
- "E2.38"
- "E2.39"
- "E2.40"
- "E2.41"
- "E2.42"
- "E2.43"
- "E2.44"
- "E2.45"
- "E2.46"
- "E2.47"
- "E2.48"
- "E2.49"
- "E2.50"
- "E2.51"
- "E2.52"
- "E2.53"
- "E2.54"
- "E2.55"
- "E2.56"
- "E2.57"
- "E2.58"
- "E2.59"
- "E2.60"
- "E2.61"
- "E2.62"
- "E2.63"
- "E2.64"
- "E2.65"
- "E2.66"
- "E2.67"
- "E2.68"
- "E2.69"
- "E2.70"
- "E2.71"
- "E2.72"
- "E2.73"
- "E2.74"
- "E2.75"
- "E2.76"
- "E2.77"
- "E2.78"
- "E2.79"
- "E2.80"
- "E2.81"
- "E2.82"
- "E2.83"
- "E2.84"
- "E2.85"
- "E2.86"
- "E2.87"
- "E2.88"
- "E2.89"
- "E2.90"
- "E2.91"
- "E2.92"
- "E2.93"
- "E2.94"
- "E2.95"
- "E2.96"
- "E2.97"
- "E2.98"
- "E2.99"
- "E2.100"
- "E2.101"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `grep -n -m1 2019-02-17 /home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/110-lote3-jobs.md` · espera: linhas=1

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
