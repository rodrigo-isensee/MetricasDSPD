---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-k660-textos-sust
commit: ee0acd6a5e55a0008cfce4a5ff91f7491c1ff4e6
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---
# Parecer de QA - K-660 textos da Sustentação (DEF-4 a DEF-9)

Vitest dos arquivos tocados (1 worker): 8 arquivos, 84 testes, verdes. Sem E2E (servidor de teste não subido para não pesar a máquina). Nenhum número muda: diff só em texto, plural e um parágrafo novo.

| Critério | Teste / conferência | Resultado | Fronteira protegida |
|---|---|---|---|
| DEF-4 pendência | notas.ts S1 cita fornecedor, outra área, janela de mudança; confere com `pausaOSla` | ok | n/a |
| DEF-5 contradição | ramos.test (n=1) e sustentacao.test (mock): "registrado depois do atendimento ficou/ficaram"; ramo 0 lido no código | ok (0 só por leitura) | 0, 1, 2+ |
| DEF-6 pergunta e nota S7 | catálogo sem "por quê"; `s7-tipo-diferenca-s6` e notas S6/S7 | ok | n/a |
| DEF-7 plurais | fmtHU(1) testado; S1 base, S3, S7 via `plural()` | ok; 0 e 2 pelo `plural` (n===1) | 0, 1, 2 |
| DEF-8 aviso duplicado | selo "Amostra pequena" + "Percentuais não publicados (mínimo de 20 itens)" | ok, redação não repete mais o "n de 20" | n=19 |
| DEF-9 Pede atenção | atencao.test e ramos.test com "para a restauração" | ok | n/a |

## Achados
- A1 (recomendado) web/src/features/sustentacao/components/CartaoS3.tsx:32 · com p1p2 = 1 a frase sai "1 (x%) foram P1 ou P2" (plural fixo); aplicar `plural(p1p2, 'foi', 'foram')`
- A2 (recomendado) web/src/features/complementares/sustentacao.tsx:382 · S12 e a nota do S2 vinda da API (testada em sustentacao.test.tsx:94) ainda dizem "abertos no sistema depois do atendimento", o jargão que o DEF-5 removeu do S1; alinhar a redação
