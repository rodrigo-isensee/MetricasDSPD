Agente destino: forge:software-architect
Pedido: 110-ship-to-production
Tipo: review
Branch: feature/110-l3-f0-job   Base: develop   Base-sha: e8d02446c7500817987acb146584a5eccf47d13f
Etapa: review   Cobre: E2.214
Revisar-sha: 32d09b097a529664c0effce1d99dfabf7dd875fd

## Objetivo
Decisão técnica sobre versão estável ou rc na publicação dos pacotes (A1 da E2.201).

## Entregar
- "E2.214 (software-architect): decisão técnica da publicação dos pacotes: estável da homolog (ajusta a ADR 0034) ou rc da homolog e estável da main." (E2.214)
- (E2.214, E2) (E1) nada aqui. (E2) Só leitura. A ADR 0034 (/home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/adr/0034-biblioteca-publicada-no-gitdev.md, linhas 28 a 34) diz que a versão estável sai da main e a pré-release X.Y.Z-rc.N sai da homolog, mas o pipeline manual publish-homolog do DevOps publicou 0.1.0 estável a partir da homolog (Histórico do pedido /home/rodrigoisensee/Metricas/MetricasDSPD/docs/pedidos/110-ship-to-production.md, linhas com publish-homolog). O porte do T15 sobe os pacotes para 0.2.0 e vai sair pela homolog. Decida, com o tech-lead em mente: (A) a ADR se ajusta à prática (estável da homolog, com o motivo e o risco), ou (B) o T15 publica 0.2.0-rc.1 da homolog e a estável fica para a main, como a ADR diz (diga o que muda nos package.json do porte e no front, que fixa versão exata). Diga o custo e o risco de cada e o que muda na ADR. Se a escolha depender do dono (por exemplo, mudar quem publica ou quando a main recebe), diga qual pergunta. Responda só no relatório. Sem pnpm, sem commit, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.214` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 71b2b7588c4b5e2e2c6909405835047e67e8a882821a229e1fda5293d43284a4 (34 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0003, ADR 0033
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações
- E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.72, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78, E2.79 · outras delegações
- E2.80, E2.81, E2.82, E2.83, E2.84, E2.85, E2.86, E2.87, E2.88, E2.89, E2.90, E2.91, E2.92, E2.93, E2.94, E2.95, E2.96, E2.97, E2.98, E2.99, E2.100, E2.101, E2.102, E2.103, E2.104, E2.105, E2.106, E2.107, E2.108, E2.109, E2.110, E2.111, E2.112, E2.113, E2.114, E2.115, E2.116, E2.117, E2.118, E2.119 · outras delegações
- E2.120, E2.121, E2.122, E2.123, E2.124, E2.125, E2.126, E2.127, E2.128, E2.129, E2.130, E2.131, E2.132, E2.133, E2.134, E2.135, E2.136, E2.137, E2.138, E2.139, E2.140, E2.141, E2.142, E2.143, E2.144, E2.145, E2.146, E2.147, E2.148, E2.149, E2.150, E2.151, E2.152, E2.153, E2.154, E2.155, E2.156, E2.157, E2.158, E2.159 · outras delegações
- E2.160, E2.161, E2.162, E2.163, E2.164, E2.165, E2.166, E2.167, E2.168, E2.169, E2.170, E2.171, E2.172, E2.173, E2.174, E2.175, E2.176, E2.177, E2.178, E2.179, E2.180, E2.181, E2.182, E2.183, E2.184, E2.185, E2.186, E2.187, E2.188, E2.189, E2.190, E2.191, E2.192, E2.193, E2.194, E2.195, E2.196, E2.197, E2.198, E2.199 · outras delegações
- E2.200, E2.201, E2.202, E2.203, E2.204, E2.205, E2.206, E2.207, E2.208, E2.209, E2.210, E2.211, E2.212, E2.213, E2.215 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): o relatório cita as linhas da ADR 0034 e do pedido que sustentam a decisão
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
