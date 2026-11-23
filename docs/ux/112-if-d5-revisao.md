# Revisão de UX: correção do IF-D5 (O26)

Etapa E1.528 do pedido 112. Escopo: commit 72a97472 do front (branch fix/112-if-d5-responsavel). Revisão por leitura; nada foi executado.

## Texto revisado

- Arquivo: `web/src/content/catalogo-metricas.ts:501`
- Antes (hipótese pelo brief): pergunta com a palavra "responsável".
- Agora: "Quantas vezes a demanda troca de mãos até ser entregue?"

## Parecer: aprovado, sem alteração de texto

- Sujeito é a demanda, não uma pessoa. Não induz leitura de avaliação individual nem de time (regra inviolável do briefing, seção 7.1).
- Mantém o sentido da ficha do O26: contagem de trocas de responsável por card entregue (CA-38). "Troca de mãos" é expressão corrente em pt-BR para passagem de posse, e combina com o nome do cartão "Passagens de mão".
- Cabe no padrão do catálogo: pergunta curta, com verbo no presente, no mesmo tom das demais ("Onde nascem os incidentes...?").
- Acessibilidade (lido): texto simples, sem dependência de cor; sem impacto de contraste ou foco.

## Observações para o K-583 (não bloqueiam este item)

- `docs/ux/metricas-tambem-disponiveis/02-especificacao.md:142` ainda diz "Quantas trocas de responsável uma demanda sofre até ser entregue?". Alinhar à pergunta aprovada.
- `web/src/features/complementares/notas.ts:274` (oQueE) diz "o responsável por uma demanda mudou". Fala de papel, não de pessoa, mas pode ser alinhada: "Quantas vezes a demanda trocou de responsável até ser entregue." Severidade baixa.
- Ficam como estão: a nota de leitura "Conta trocas, nunca quem" (notas.ts:278) e os cuidados (notas.ts:280), que reforçam o limite.
- A palavra "responsável" em descrição técnica (como se calcula, CA-38) é correta e não precisa mudar; o ponto de atenção é só a pergunta de abertura e o "o que é".

## Limites desta revisão

- Sem acesso a shell nesta sessão: não rodei `forge-check docs` nem nenhum teste. Não conferi o diff do commit (apenas o estado do arquivo na worktree).
