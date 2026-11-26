---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k598-aviso-sssc
commit: 9d6cf5feea607b404889bfe9363454288361b5b0
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: K-598 L2, aviso dos chamados fora do recorte na Sustentação (E18.134)

Branch `feature/113-k598-aviso-sssc` do repositório do front, head `9d6cf5fe`, um commit sobre `9680140`. O `Revisar-sha` do brief, `a72295a1`, é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: `AvisoForaDoRecorte.tsx` (novo, 35 linhas), `VisaoSustentacao.tsx` (2 linhas) e `aviso-fora-do-recorte.test.tsx` (teste novo). Dentro do teto H1. Os MRs deste projeto não têm pipeline: este parecer não afirma CI verde e cita os testes rodados abaixo.

## Lido

- O número vem do back como está: `useEstadoColeta('acelerato').data.foraDoRecorte`, do contrato `@metricas-dspd/contratos` 0.6.0 (`chamados` inteiro não negativo, `medidoEm` string, objeto `nullable`). Nenhum cálculo no front; só o BusinessMap fica de fora (o hook pede só o Acelerato), sem mistura de fontes.
- Some quando `data` não existe (carregando, erro sem dado anterior), com `null`, sem o campo (back anterior ao 0.6.0) e com zero (`!fora || fora.chamados <= 0`).
- Texto sem nome de organização, equipe nem pessoa (decisões 8a e 25b). "Categoria de incidente" não decide a pergunta 27 (SSSC-I ou toda categoria com INCIDENTE): o front repete o que o back contar.
- Data no fuso `America/Sao_Paulo`, independente do `TZ` do teste; `role="note"` num `<p>`, posto antes da faixa "Pede atenção", lido pelo leitor de tela.
- Regras invioláveis: sem pessoa, sem ranking, sem percentil ou tempo calculado no front.

## Testes (cópia por `git archive 9d6cf5fe` em pasta de `mktemp -d`, 2 workers)

- `aviso-fora-do-recorte.test.tsx`: 5 de 5 verdes.
- `src/features/sustentacao` (arquivos que montam a `VisaoSustentacao`): 5 arquivos, 60 de 60 verdes.
- `eslint` nos 3 arquivos: rc=0. `tsc --noEmit` em `tsconfig.app.json` e `tsconfig.test.json`: rc=0.

## Mutantes (revisor, só na cópia)

- M1 `fora.chamados <= 0` → `< 0`: morto (caso zero).
- M2 sem `!fora ||`: morto (casos null e ausente).
- M3 `n === 1 ? 'não entra'` → `false ?`: sobrevive (5 de 5 verdes); o teste do singular não ancora o fim da frase, e "não entram" contém "não entra".
- M4 sem a guarda `Number.isNaN` em `dataMedida`: sobrevive (nenhum caso com data ilegível).
- M5 `{quando ? ...}` → `{true ? ...}`: sobrevive (mesmo motivo do M4).

O código está certo nos três ramos sobreviventes (leitura); a falta é de teste, por isso não bloqueia.

## Achados

- A1 (recomendado) web/src/features/sustentacao/aviso-fora-do-recorte.test.tsx:42 · o caso singular confere só um prefixo da frase; M3 ("não entram" com 1 chamado) sobrevive. Ancorar a frase inteira, até "nos números desta aba. Medido em 24/11/2026.".
- A2 (recomendado) web/src/features/sustentacao/components/AvisoForaDoRecorte.tsx:6 · a guarda de data ilegível e o ramo sem "Medido em" não têm teste (M4 e M5 sobrevivem). Um caso com `medidoEm: 'x'` que espere o texto terminando em "desta aba." mata os dois.
- A3 (recomendado) web/src/features/sustentacao/aviso-fora-do-recorte.test.tsx:54 · a ausência do aviso espera um `setTimeout` de 50 ms; o teste depende do tempo. Esperar o estado da coleta carregado (um elemento que dependa dele) antes de afirmar a ausência.
