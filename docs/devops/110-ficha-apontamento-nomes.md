# 110 - Ficha do DevOps: nome da pessoa na aba Apontamento, só em homologação (P-110-36)

Complemento de `docs/devops/110-ficha-implantacao.txt` (linhas 42, 49, 62 e 75). Desenho: `docs/architecture/110-p110-36-nomes-homolog.md`. ADR 0020 revisão 8 e ADR 0018 revisão 2.

## Variáveis da `api` por ambiente

| Variável | Homologação | Produção |
|---|---|---|
| `APONTAMENTO_NOMES` | `1` (só depois da ordem de virada abaixo) | `0` (literal, nunca ligar) |
| `APONTAMENTO_HOSTS` | `metricas-dspd.homol.redeunifique.com.br` | nome oficial de produção (P-110-28) |
| `APONTAMENTO_REDE_INTERNA` | faixas CIDR IPv4 privadas da rede corporativa (fornecidas pela rede ou pelo DevOps) | não declarar |
| `APONTAMENTO_PROXIES` | rede de pods do ingress e do front, prefixo `/16` ou mais específico; nunca a faixa dos nós nem a dos clientes | não declarar |

As duas listas vêm juntas ou nenhuma, só em IPv4 privado (10/8, 172.16/12, 192.168/16), sem valor padrão. Valor inválido recusa a partida da `api` pelo nome da variável.

## Requisitos da cadeia (por escrito, pelo DevOps)

- C-1 (bloqueante): a borda (ingress) vê o IP real do cliente, sem NAT antes dela (`externalTrafficPolicy: Local` no Service do controlador, ou PROXY protocol). Havendo proxy corporativo antes, ele repassa o cliente e o IP dele entra em `APONTAMENTO_PROXIES`.
- C-2: a borda não adota o `X-Forwarded-For` vindo do cliente (ingress-nginx com `use-forwarded-headers` desligado, salvo proxy corporativo declarado) e anexa o endereço que viu.
- C-3: o nginx do front anexa (`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` no `location /api/`), sem substituir nem descartar. No repositório do front, o mesmo trecho vai no template com `API_UPSTREAM`.
- C-4 (recomendado): allowlist de origem no ingress de homologação com as mesmas faixas de `APONTAMENTO_REDE_INTERNA`.

## Ordem de virada

`APONTAMENTO_NOMES=1` só entra no cofre de homologação depois de (i) código na `develop` com review e QA, (ii) C-1 a C-3 confirmados, (iii) S-A e S-B verdes numa janela curta acompanhada pelo `devops-engineer`. Se S-B falhar, `APONTAMENTO_NOMES=0` na hora e o caso volta ao arquiteto.

## Smoke de implantação em homologação

Soma-se ao smoke da R7-5; roda a cada implantação e a cada troca das listas.

- S-A: de uma máquina da rede interna, `GET /api/apontamento` com o `Host` oficial responde 200 e ao menos um rótulo de pessoa não casa com `^Pessoa \d+$`. Nenhuma linha `nome-oculto-fora-da-rede` no log da `api` para esse pedido.
- S-B (contraprova, prova C-1): trocar temporariamente `APONTAMENTO_REDE_INTERNA` por um `/32` com o IP de quem testa; dessa máquina o nome aparece; de outra máquina da rede interna todos os rótulos casam com `^Pessoa \d+$`. Se a segunda vir nome, há NAT ou faixa larga em `APONTAMENTO_PROXIES`: interruptor a `0`. Restaurar a lista ao fim.
- S-C: de fora da rede interna (rede móvel, sem VPN), o nome do ambiente não responde (ADR 0018 RV1(i)).
- Produção: o smoke confere que todo rótulo casa com `^Pessoa \d+$`.

A VM provisória (`docs/devops/105-implantacao-vm.md`) continua com `APONTAMENTO_NOMES=0`.
