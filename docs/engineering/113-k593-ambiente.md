# K-593: variável `DSPD_AMBIENTE` (rascunho da ficha para o DevOps)

Pedido 113, E18.123 (K-593; decisão do dono de 23/11: a trava `parametros-mudaram` da coleta do Acelerato só vale na produção). Rascunho do node-backend; o `devops-engineer` revisa e passa para `docs/devops/`. Sem segredo: o valor é só um rótulo de ambiente.

## O que a variável faz

| Valor de `DSPD_AMBIENTE` | Trava de mudança de critério | Comportamento da coleta (`pnpm coleta ac`, worker) |
| --- | --- | --- |
| ausente ou vazio | ligada (padrão seguro) | igual a `producao` |
| `producao` | ligada | mudança de origem, lista ou SQL sem `--reconhecer-mudanca` recusa com `parametros-mudaram` |
| `homologacao` | desligada | a mudança é reconhecida sozinha (só acrescenta, registro automático no controle, aviso sem hash); `lista-sobrescrita` e `reconhecimento-sem-versao` continuam travando |
| qualquer outro | recusa a partida | a mensagem cita só o nome da variável |

`--reconhecer-mudanca` por pessoa continua valendo nos dois ambientes e tem precedência. A produção ignora, como base, as linhas automáticas da homologação.

## O que configurar em cada ambiente

- **Homologação (DevOps):** definir `DSPD_AMBIENTE=homologacao` no ambiente do processo da coleta (api, worker ou job de coleta do Acelerato), junto das demais variáveis da homologação.
- **Produção (VM, `/etc/metricas-dspd/compose.env`):** não definir a variável (ou `DSPD_AMBIENTE=producao`). Ela não entra em `docker-compose.prod.yml` nem em `docker-compose.yml`; um teste da suíte garante isso.
- **Local (`.env`):** opcional; sem ela vale produção. Veja o comentário em `.env.example`.

## Conferência

1. Em homologação, a primeira coleta depois de mudança de critério não recusa; o resultado em JSON mostra o aviso de reconhecimento automático.
2. Em produção, a mesma mudança recusa com `parametros-mudaram` e a mensagem diz que a trava só vale em produção.
3. Nenhum valor de parâmetro, hash ou credencial aparece no log.
