# w2f7-1 - testes fora do diff ainda esperam o texto antigo do S8
- Estado: FECHADO em 4058683a (E6.467); revalidado no QA E6.469 (vitest local verde, grep do texto antigo vazio).
- Severidade: alta (derruba a bateria e o E2E do CI)
- Responsável sugerido: react-frontend
- Ambiente: feature/118-w2-f7-pacotes, ec694bda, vitest local

## Passos para reproduzir
1. `cd web && npx vitest run src/features/complementares/vazio-nota-exclusao.test.tsx`
2. Ler `e2e/tests/complementares.spec.ts:326` (COMP-12).

## Resultado esperado
Os testes seguem os textos novos da UX (E6.446): "sem resposta à pergunta dos 90 dias" e "com resposta à pergunta dos 90 dias".

## Resultado obtido
- `vazio-nota-exclusao.test.tsx` "S8: vazio com itens de fora mostra a nota" falha: o regex termina em "no campo".
- `complementares.spec.ts:326` espera "com resposta no campo de reincidência", texto que não existe mais (leitura; playwright não rodado).

## Evidência
1 falha de 43 nos 3 arquivos fora do diff (`vazio-nota-exclusao`, `diaria`, `notas-sem-simulado`); `sustentacao.tsx:89` traz o texto novo.
