# 113-k600-opcao-setor-outra-area - Opção de setor vinda só da Outra área
- Status: fechado em 92ca8d26 (revalidado em 181f882e, QA E18.406)
- Severidade: média
- Responsável sugerido: node-backend
- Ambiente: feature/113-k600-modo-back, 01a27a76, vitest com banco falso

## Passos para reproduzir
1. Montar o cenário de `apontamento-modo-equipe.test.ts` e somar uma linha da pessoa 3 (fora do DSPD, vira Outra área) no quadro 79 (Marketing e Vendas), equipe Time D.
2. Consultar `modo=equipe` sem filtro: ler `opcoes.setores` e `opcoes.equipes`.
3. Consultar `modo=equipe&setor=marketing-e-vendas`.

## Resultado esperado
Sem `marketing-e-vendas` nem `time-d` nas opções (Outra área fica fora do modo equipe); nenhuma opção que dá recorte vazio.

## Resultado obtido
`opcoes.setores` = ciencia-de-dados, marketing-e-vendas, plataformas, sistemas-corporativos; `opcoes.equipes` inclui time-d. Escolher o setor: 0 apontamentos, 0 pessoas.

## Evidência
Sonda temporária (apagada), saída: `MKT {"segundos":0,"apontamentos":0,"pessoasAtivas":0,...}`. Causa: `servico.ts:260` usa `noRecorte` sem tirar `PESSOA_OUTRA_AREA` (o das equipes tira, via `equipesDoModo`).

## Fechamento
Decisão P-K600-5 = 1a: Outra área entra pelo setor do quadro; opções só do que o recorte devolve. Teste `opções batem com o recorte` e mutantes M14, M17 e M18 mortos.
