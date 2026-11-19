---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-l2-pem-acelerato
commit: 49967f0a914ee9d03955248653e78acb1fe99b7b
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: 110-ship-to-production, lote 2 (PEM do Acelerato por conteúdo de variável)

Etapa E2.15. Diff lido: `ab7c0dae..49967f0a` (8 arquivos: `.env.example`, `server/src/modulos/acelerato/{config,tls,index}.ts`, `server/src/entradas/{coleta,apoio-l9c}.ts`, `server/tests/{acelerato-config-tls,coleta-nomes-env}.test.ts`). Leitura estática, git só leitura; nenhum `.env` real aberto (`.env.example` lido por `git show 49967f0a:.env.example`).

## Gatilhos
Gatilhos: segredo e configuração (`.env.example`, variável nova), transporte seguro (TLS fixado por impressão, ADR 0023 §3, mitigação M3), mensagem de erro na partida (M2).

## Achados
- A1 (recomendado) docs/architecture/adr/0023-acelerato-pela-tabela-mysql.md:37 · ADR 0023 §3 e o runbook da coleta ainda dizem que ACELERATO_MYSQL_TLS_CERT_FILE é obrigatória; registrar a regra nova (exatamente uma fonte: FILE ou PEM; as duas ou nenhuma recusam a partida) para quem configura o cluster.
- A2 (recomendado) server/tests/acelerato-config-tls.test.ts:98 · os casos de PEM rodam só com o utilitário de certificado no PATH (comCert); o CI do GitDev deve falhar, não pular, quando ele faltar, senão a prova da partida some calada.

## Sondas

## Detalhe dos achados
**O que foi conferido e está correto (sem achado):**
- **Segredo e valores de exemplo:** `.env.example:58` acrescenta só `# ACELERATO_MYSQL_TLS_CERT_PEM=`, comentado e sem valor, ao lado das demais `ACELERATO_MYSQL_*` (linhas 51 a 60, todas sem valor real; CT-39 mantido). O PEM é certificado público do servidor, não segredo; a autoridade continua a impressão `ACELERATO_MYSQL_TLS_SHA256`.
- **Falha na partida, fechada:** `config.ts:25` valida o PEM na partida (teto de 16 384 caracteres antes de interpretar; certificado X.509 legível, senão recusa). `config.ts:72` exige exatamente uma fonte, contada pelo ambiente bruto (vazio vale como ausente, `config.ts:66`): nenhuma ou as duas recusam citando os dois nomes, sem ambiguidade sobre qual certificado vale. A recusa de `NODE_TLS_REJECT_UNAUTHORIZED=0` (`config.ts:64`) segue intacta. `tls.ts:43-49` (`prepararTlsDaConfig`) recalcula a impressão do PEM e recusa com `tls-impressao-diferente` se diferir da fixada; sem fonte, `tls-configuracao`. O pinning na conexão (`tls.ts:73-83`, `rejectUnauthorized: true`, conferência por impressão) não mudou, e vale igual para as duas fontes.
- **Logs sem conteúdo de certificado:** o issue do validador tem mensagem fixa (`PEM inválido`); só o nome da variável sai (`variaveisInvalidas`). `ErroColeta` tem mensagem fixa por código e filtra `coluna` por padrão de nome. As duas entradas (`coleta.ts:37`, `apoio-l9c.ts:13`) imprimem só `paraLog()`/categoria. O teste em `acelerato-config-tls.test.ts:119` confere que mensagem, JSON e pilha do erro não contêm o conteúdo do PEM inválido. Nenhum ponto do código fora de `config.ts`/`tls.ts` lê `tlsCertPem` (nem `montarParametros`, que vai a `ctl_coleta.parametros`).
- **Melhor que o plano:** `docs/devops/110-plano.md` previa gravar o PEM em arquivo temporário 600; a implementação o mantém em memória, sem arquivo no disco: menos superfície. O nome final é `ACELERATO_MYSQL_TLS_CERT_PEM` (o plano dizia `..._TLS_CERT`); o `.env.example` dos lotes 1 e 2 já usa o nome final.
- **Normalização de `\n` literal** (`tls.ts:29-31`): base64 de PEM não contém barra invertida; a troca não abre caminho para aceitar outro certificado, porque a impressão é recalculada depois.
- **PEM com mais de um certificado:** a impressão é a do primeiro, e a conexão confere a do certificado recebido; certificado extra na cadeia não muda a confiança. Quem controla a variável já controla a senha, então não há ganho para atacante.

**A1** · evidência: `docs/architecture/adr/0023-acelerato-pela-tabela-mysql.md:37` ("As duas são obrigatórias") e `docs/devops/runbook-coleta-diaria.md:31` (só `..._CERT_FILE`). Caminho de ataque: nenhum; é risco operacional (quem configura o Kubernetes não sabe que as duas juntas recusam a partida). Os scripts `scripts/demo-dado-real.sh:43` e `scripts/consultas-leitura-098-099.sh:53,70` exigem o arquivo e falham fechados sem ele, o que é seguro; registrar que eles seguem só no modo arquivo. Severidade: informativa. Correção mínima: emenda na ADR 0023 §3 e no runbook com a regra de exatamente uma fonte. Esforço P. Dono: `software-architect` (ADR) e `devops-engineer` (runbook).

**A2** · evidência: `server/tests/acelerato-config-tls.test.ts:98,112,119` usam `comCert`, que depende do utilitário de certificado no PATH. Medida do assistente (`fila360`, `fila363`): utilitário presente, casos de PEM rodaram, 63/63 verdes, tipos e lint rc 0 em `49967f0a`. Caminho de ataque: nenhum direto; uma imagem de CI sem o utilitário esconderia regressão na partida. Severidade: baixa. Correção mínima: no job de testes do servidor no GitDev, garantir o utilitário na imagem ou falhar quando faltar. Esforço P. Dono: `devops-engineer`.

**O que o CI do GitDev deve conferir quando existir** (hoje não há pipeline; vale a medida do assistente): (1) a suíte do servidor com os casos `comCert` executados, nenhum pulado; (2) a varredura de segredos com redação sobre o diff do PR; (3) a auditoria de dependências do gerenciador de pacotes (este lote não muda dependência); (4) um teste de `.env.example` que barre valor em qualquer `ACELERATO_MYSQL_*` (CT-39).

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas: leitura estática e git só leitura. Faltaram no PATH: varredor de segredos, auditor de dependências e SAST (lacuna registrada; ficam para o CI). Suíte não rodada aqui (brief: sem gerenciador de pacotes); vale a medida do assistente em `49967f0a`, e a suíte inteira fica para o CI do PR quando houver.
