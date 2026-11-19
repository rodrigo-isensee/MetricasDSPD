Agente destino: forge:node-backend
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: fix/098-vocabulario-times-novos   Base: develop   Base-sha: 35f819b8ee4a333d73206370d865afca28bf5a26
Etapa: codigo   Cobre: E1.36

## Objetivo
Volta do review E1.32 do vocabulário: o A1 foi resolvido pelo dono (PADRÃO igual a NORMAL, fora do S1, como o código já faz); ficam os recomendados.

## Entregar
- "E1.36 (node-backend): volta do review do vocabulário (A2, A4, A5; A1 resolvido pelo dono)." (E1.36)
- (E1.36, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario (head d486b556). Decisão do dono às 17:46: as PADRÃO ficam exatamente como NORMAL (P4 e fora do S1), então o código e o teste do A1 ficam como estão; acrescente só um comentário em normalizador.ts citando a decisão. Faça os recomendados do parecer docs/reviews/098-vocabulario-times-novos.md (não o altere): A2 o motivo da versão de critério em acelerato-dominio.json:6 cita o vocabulário novo; A4 teste em packages/metricas/src/acelerato/ei-sust.test.ts para as 7 etapas parecidas decididas pelo dono às 17:22 (Em Preparação HML, Em Preparação Produção, Em Testes HML, Enviar Comunicação, Anexar Evidências de Testes, Preparar RDM, Em Elaboração) contando como tempo do time; A5 as 5 chaves de categoria do §1.2 do de-para (344, 348, 323, 4210, 4208) no arquivo, se a grafia bater. O A3 (acelerato-listas.md) já foi feito pelo arquiteto. Rode só os testes que tocar, um por vez (máquina carregada), sem pronto; cole os rc. Sem commit, sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. (E3) e (E4) ficam fora. Sem commit.
- arquivos: server/ packages/metricas/ docs/architecture/fontes/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.36` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até fd2b54254d936ecc947b76fa0a7f5f4d09359b3e2019d40251ec9e0b9bc66651 (19 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0031, ADR 0032, ADR 0023
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-vocabulario-times-novos` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 098-acelerato-todos-os-times --branch fix/098-vocabulario-times-novos --base develop --base-sha 35f819b8ee4a333d73206370d865afca28bf5a26 --etapa codigo` · espera: rc=0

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
