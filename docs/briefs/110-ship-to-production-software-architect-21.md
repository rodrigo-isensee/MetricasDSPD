Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-l3-f0-job   Base: develop   Base-sha: e8d02446c7500817987acb146584a5eccf47d13f
Etapa: codigo   Cobre: E2.276

## Objetivo
Desenho da DECISÃO DO DONO P-110-36: nome da pessoa na aba Apontamento ligado na homologação, só para a rede interna, sem login pelo AD agora.

## Entregar
- "E2.276 (software-architect): desenho da P-110-36, nome no Apontamento da homologação só para a rede interna." (E2.276)
- (E2.276, E2) (E1) nada aqui. (E2) Só leitura no código (git show origin/develop:caminho). Hoje a guarda R7-4 em server/src/plataforma/config.ts:68-70 recusa a partida da API com APONTAMENTO_NOMES=1 e APONTAMENTO_HOSTS preenchida, e docker-compose.prod.yml:44 fixa APONTAMENTO_NOMES em 0; as ADRs 0020 (rev. 4) e 0018 (D-1) e a decisão do dono de 2026-11-01 no pedido 059 (nome real só na máquina do dono ou rede local sob controle dele) são a base. Grave docs/architecture/110-p110-36-nomes-homolog.md com: (1) o que muda na guarda (aceitar nome com APONTAMENTO_HOSTS quando a origem do pedido for da rede interna, com a lista de faixas configurável e a decisão de onde se confere: proxy da empresa, cabeçalho confiável ou IP de origem; diga o que é confiável atrás do proxy e o que não é), (2) o que muda no compose e no roteiro do DevOps, (3) a revisão de texto das ADRs 0020 e 0018 que registra P-110-36 sem apagar o histórico, (4) testes que provam (nome aparece da rede interna, não aparece de fora, partida recusada se a lista estiver vazia), (5) os pontos para o security-engineer. Rode nada que exija shell se não tiver; o Jarvis confere o docs. Só esse arquivo; sem commit, sem pnpm, sem ler .env. Sem commit.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.276` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 25281857f9ca243ec15ddf6242a917ad2c95a2547f8eb3c38aa06ca99f6adc7f (38 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0003, ADR 0030, ADR 0033, ADR 0035

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações
- E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.72, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78, E2.79 · outras delegações
- E2.80, E2.81, E2.82, E2.83, E2.84, E2.85, E2.86, E2.87, E2.88, E2.89, E2.90, E2.91, E2.92, E2.93, E2.94, E2.95, E2.96, E2.97, E2.98, E2.99, E2.100, E2.101, E2.102, E2.103, E2.104, E2.105, E2.106, E2.107, E2.108, E2.109, E2.110, E2.111, E2.112, E2.113, E2.114, E2.115, E2.116, E2.117, E2.118, E2.119 · outras delegações
- E2.120, E2.121, E2.122, E2.123, E2.124, E2.125, E2.126, E2.127, E2.128, E2.129, E2.130, E2.131, E2.132, E2.133, E2.134, E2.135, E2.136, E2.137, E2.138, E2.139, E2.140, E2.141, E2.142, E2.143, E2.144, E2.145, E2.146, E2.147, E2.148, E2.149, E2.150, E2.151, E2.152, E2.153, E2.154, E2.155, E2.156, E2.157, E2.158, E2.159 · outras delegações
- E2.160, E2.161, E2.162, E2.163, E2.164, E2.165, E2.166, E2.167, E2.168, E2.169, E2.170, E2.171, E2.172, E2.173, E2.174, E2.175, E2.176, E2.177, E2.178, E2.179, E2.180, E2.181, E2.182, E2.183, E2.184, E2.185, E2.186, E2.187, E2.188, E2.189, E2.190, E2.191, E2.192, E2.193, E2.194, E2.195, E2.196, E2.197, E2.198, E2.199 · outras delegações
- E2.200, E2.201, E2.202, E2.203, E2.204, E2.205, E2.206, E2.207, E2.208, E2.209, E2.210, E2.211, E2.212, E2.213, E2.214, E2.215, E2.216, E2.217, E2.218, E2.219, E2.220, E2.221, E2.222, E2.223, E2.224, E2.225, E2.226, E2.227, E2.228, E2.229, E2.230, E2.231, E2.232, E2.233, E2.234, E2.235, E2.236, E2.237, E2.238, E2.239 · outras delegações
- E2.240, E2.241, E2.242, E2.243, E2.244, E2.245, E2.246, E2.247, E2.248, E2.249, E2.250, E2.251, E2.252, E2.253, E2.254, E2.255, E2.256, E2.257, E2.258, E2.259, E2.260, E2.261, E2.262, E2.263, E2.264, E2.265, E2.266, E2.267, E2.268, E2.269, E2.270, E2.271, E2.272, E2.273, E2.274, E2.275 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): docs/architecture/110-p110-36-nomes-homolog.md existe, sem commit (o Jarvis commita)
- PQ-2 (cmd, do Jarvis): `forge-check docs docs/architecture/110-p110-36-nomes-homolog.md` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
