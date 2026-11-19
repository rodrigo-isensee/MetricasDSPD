---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l2-pem-acelerato
commit: 49967f0a914ee9d03955248653e78acb1fe99b7b
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---

# QA: 110 lote 2, PEM do Acelerato por conteúdo de variável

Escopo lido: `git diff ab7c0dae..49967f0a` (config.ts, tls.ts, index.ts, coleta.ts, apoio-l9c.ts, `.env.example` e os dois testes). Plano em `docs/devops/110-plano.md`. Não há especificação de UX (configuração de servidor). Sem PR e sem pipeline no GitDev: a suíte inteira fica para o CI do PR. Aqui valem a medida do assistente (fila360: 62/63 com uma falha em `coleta-nomes-env.test.ts:27`; fila363: vitest 63/63, eslint dos 7 arquivos rc 0, `tsc --noEmit` rc 0, casos de PEM rodaram sem pulo) e a leitura do QA. Não rodei teste, vermelho antes do verde nem `forge-mutante` (restrição do brief: sem pnpm); a análise de mutantes abaixo é por leitura.

## Obrigações e testes
| Obrigação | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| Aceitar só o PEM, sem o caminho, e conferir a impressão na partida | `acelerato-config-tls.test.ts` "PEM por conteúdo" | verde (fila363) | impressão diferente recusa (`tls-impressao-diferente`) |
| `\n` literal e pontas aparadas | mesmo teste (`replaceAll('\n','\\n')`) | verde | PEM de painel de segredo de uma linha |
| Modo arquivo continua valendo | "modo arquivo" | verde | arquivo inexistente: `tls-configuracao` |
| PEM inválido ou vazio; as duas fontes; nenhuma | "erros de partida do PEM" | verde | zero fontes, duas fontes, lixo; conteúdo nunca na mensagem, no JSON nem na pilha |
| Sem `CERT_FILE` a recusa cita os dois nomes | CT-10 ajustado (2 linhas) | verde | variável ausente ou `''` |
| Lista de faltantes do worker cita o certificado | `coleta-nomes-env.test.ts` (inclui `CERT_PEM`) | verde após a correção da fila363 | ambiente vazio: todos os nomes, sem valor |

Todas as obrigações do lote têm teste. O ajuste do teste existente é legítimo: a regra mudou (a fonte do certificado passou a ser FILE ou PEM) e o teste novo continua exigindo os dois nomes, então não enfraquece o oráculo.

## Mutantes que sobreviveriam (por leitura)
| Mutante | Sobrevive? | Observação |
|---|---|---|
| `fontes !== 1` para `=== 0` | não | o teste "as duas fontes" cai |
| remover `.trim()` ou o `replaceAll` | não | `toEqual` com `pem.trim()+\n` e o caso de uma linha |
| remover o `try/catch` de `pemConteudo` | não | o caso do lixo cai |
| inverter a precedência PEM/FILE em `prepararTlsDaConfig` | sim | nenhum teste passa as duas fontes juntas à função; só a config as impede (ver A2) |
| `.max(16_384)` para outro valor | sim | nenhum teste no limite (16384 aceita, 16385 recusa) (ver A1) |
| remover o `!nomes.includes(n)` (dedupe) | sim | PEM inválido com `CERT_FILE` também definido não é testado; duplicaria o nome na lista (ver A1) |
| `prepararTls(..., config.tlsCertFile)` de volta em `coleta.ts` e `apoio-l9c.ts` | só o `tsc` pega | `tlsCertFile` agora é opcional; nenhum teste executa as entradas com PEM; o `tsc` no CI cobre |

## Achados
- A1 (recomendado) server/tests/acelerato-config-tls.test.ts:120 · Faltam duas bordas: PEM de 16384 e 16385 caracteres (limite do `.max`) e PEM inválido com `CERT_FILE` também definido (o nome do PEM não pode repetir).
- A2 (recomendado) server/tests/acelerato-config-tls.test.ts:130 · Sem teste da precedência quando `tlsCertPem` e `tlsCertFile` chegam juntos a `prepararTlsDaConfig`; o contrato (PEM vence) fica sem guarda.
- A3 (recomendado) scripts/consultas-leitura-098-099.sh:53 · O script ainda exige `ACELERATO_MYSQL_TLS_CERT_FILE` (também `demo-dado-real.sh:43`): numa VM só com `CERT_PEM` eles recusam. Fora do lote; decidir se entra no plano 110 ou se fica registrado.
- A4 (recomendado) server/tests/acelerato-estatico.test.ts:151 · Os testes do `.env.example` não listam `TLS_CERT_PEM`; a linha nova do exemplo não tem guarda de existência.

## Observações
Nenhum bloqueante: não há defeito provado nem requisito violado. Segurança: o conteúdo do PEM não vai à mensagem (testado) e o PEM é certificado público, não segredo.

## O que o CI deve conferir quando existir
- Vitest completo do `server` (63/63 ou mais), `tsc --noEmit` e eslint do `server`, no mesmo sha.
- O check do sha `49967f0a` (ou o do squash) todo verde, e2e incluso; este parecer não cita check-run porque ainda não há PR.
- Rodar `forge-testes --vermelho ab7c0dae` (ou equivalente do projeto) para provar que os três testes novos caem sem `tls.ts`/`config.ts` novos; não foi feito aqui.
- Conferir que `openssl` existe no runner: sem ele `comCert` pula os três testes novos e a suíte passaria sem eles (guarda: exigir que não haja pulo).
