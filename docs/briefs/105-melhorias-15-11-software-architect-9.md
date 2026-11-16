Agente destino: forge:software-architect
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: docs/105-plano-causa-raiz   Base: develop   Base-sha: 202d03d1c35d75dc351106a2dc7d7694beb2b51d
Etapa: codigo   Cobre: E7.80

## Objetivo
Operacionais com dado real.

## Entregar
- "E7.80 (software-architect): campo causa raiz existente no BusinessMap: como ligar ao O17." (E7.80)
- (E7.80, E7) (E1) (E2) (E3) (E4) (E5) (E6) nada aqui. Dono (16/11): "tenho um campo causa raiz" no BusinessMap. O O17 publica por sistema com dado real; a parte de causa raiz está sem dado (MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL em packages/contratos/src/origem.ts). O domínio versionado do BusinessMap não mapeia nenhum campo customizado (businessmap-dominio.json, "campos": []); o normalizador já sabe ler custom_fields por um mapa (server normalizador.ts perto da linha 139). Só leitura do código (não escreva no repositório). Descubra se a coleta já traz custom_fields dos cards no staging (allow-list.ts) e o que é preciso para ligar um campo: mapa em businessmap-dominio.json, ref-sync, reprojeção, versão de critério do O17. Escreva a consulta só de leitura em /home/rodrigoisensee/pedidos-assistente/consulta-causa-raiz.sql que liste, nos cards de bug, os ids de campo customizado presentes e, para cada um, quantos cards preenchidos e os valores distintos SÓ se forem de lista fechada (nunca texto livre; se o campo for texto livre, só a contagem), sem pessoa nem título, com o ID antes de cada bloco, no molde de consulta-taticas.sql. Diga: se a causa raiz do BusinessMap serve como a causa raiz do O17 (o O17 dizia que a causa raiz é do Registro de Problemas e a causa aparente não serve), lotes, portões (security-engineer se a coleta mudar) e dúvidas do dono com recomendação. Grave em /home/rodrigoisensee/pedidos-assistente/plano-causa-raiz.md, curto.
- arquivos: /home/rodrigoisensee/pedidos-assistente/plano-causa-raiz.md, /home/rodrigoisensee/pedidos-assistente/consulta-causa-raiz.sql

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 041934047bb832c189ca8cdf84936337792aaef0953b4caa395b235ba3e45168 (45 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E1.6 (n…" · outra
- "E1.7 (n…" · outra
- "E1.8 (t…" · outra
- "E1.9 (q…" · outra
- "E1.10 (n…" · outra
- "E1.11 (n…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (r…" · outra
- "E3.5 (t…" · outra
- "E3.6 (q…" · outra
- "E3.7 (u…" · outra
- "E3.8 (t…" · outra
- "E3.9 (r…" · outra
- "E3.10 (r…" · outra
- "E3.11 (t…" · outra
- "E3.12 (q…" · outra
- "E3.13 (r…" · outra
- "E3.14 (t…" · outra
- "E3.15 (q…" · outra
- "E3.16 (u…" · outra
- "E3.17 (r…" · outra
- "E3.18 (t…" · outra
- "E3.19 (q…" · outra
- "E3.20 (u…" · outra
- "E3.21 (t…" · outra
- "E3.22 (r…" · outra
- "E3.23 (t…" · outra
- "E3.24 (q…" · outra
- "E3.25 (r…" · outra
- "E3.26 (t…" · outra
- "E3.27 (q…" · outra
- "E3.28 (r…" · outra
- "E3.29 (t…" · outra
- "E3.30 (n…" · outra
- "E3.31 (r…" · outra
- "E3.32 (t…" · outra
- "E3.33 (q…" · outra
- "E3.34 (n…" · outra
- "E3.35 (t…" · outra
- "E3.36 (q…" · outra
- "E3.37 (u…" · outra
- "E3.38 (t…" · outra
- "E3.39 (r…" · outra
- "E3.40 (t…" · outra
- "E3.41 (q…" · outra
- "E3.42 (s…" · outra
- "E3.43 (t…" · outra
- "E3.44 (u…" · outra
- "E3.45 (n…" · outra
- "E3.46 (t…" · outra
- "E3.47 (q…" · outra
- "E3.48 (r…" · outra
- "E3.49 (r…" · outra
- "E3.50 (t…" · outra
- "E3.51 (q…" · outra
- "E3.52 (u…" · outra
- "E3.53 (r…" · outra
- "E3.54 (t…" · outra
- "E3.55 (q…" · outra
- "E3.56 (t…" · outra
- "E3.57 (d…" · outra
- "E3.58 (t…" · outra
- "E3.59 (q…" · outra
- "E3.60 (r…" · outra
- "E3.61 (t…" · outra
- "E3.62 (q…" · outra
- "E3.63 (s…" · outra
- "E3.64 (t…" · outra
- "E4.1 (a…" · outra
- "E4.2 (a…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E5.6 (n…" · outra
- "E5.7 (t…" · outra
- "E5.8 (d…" · outra
- "E5.9 (t…" · outra
- "E5.10 (d…" · outra
- "E5.11 (d…" · outra
- "E5.12 (t…" · outra
- "E5.13 (t…" · outra
- "E5.14 (t…" · outra
- "E5.15 (s…" · outra
- "E5.16 (q…" · outra
- "E5.17 (d…" · outra
- "E5.18 (t…" · outra
- "E5.19 (d…" · outra
- "E5.20 (t…" · outra
- "E5.21 (t…" · outra
- "E5.22 (t…" · outra
- "E5.23 (s…" · outra
- "E5.24 (q…" · outra
- "E5.25 (d…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra
- "E6.3 (t…" · outra
- "E6.4 (q…" · outra
- "E6.5 (n…" · outra
- "E6.6 (n…" · outra
- "E6.7 (u…" · outra
- "E6.8 (n…" · outra
- "E6.9 (t…" · outra
- "E6.10 (q…" · outra
- "E6.11 (n…" · outra
- "E6.12 (t…" · outra
- "E6.13 (q…" · outra
- "E6.14 (t…" · outra
- "E6.15 (q…" · outra
- "E6.16 (n…" · outra
- "E6.17 (t…" · outra
- "E6.18 (q…" · outra
- "E6.19 (s…" · outra
- "E6.20 (n…" · outra
- "E6.21 (t…" · outra
- "E6.24 (n…" · outra
- "E6.25 (t…" · outra
- "E6.26 (q…" · outra
- "E6.27 (s…" · outra
- "E6.28 (n…" · outra
- "E6.29 (u…" · outra
- "E6.30 (r…" · outra
- "E6.31 (t…" · outra
- "E6.32 (q…" · outra
- "E6.33 (u…" · outra
- "E6.34 (r…" · outra
- "E6.35 (u…" · outra
- "E6.36 (t…" · outra
- "E6.37 (q…" · outra
- "E6.38 (r…" · outra
- "E6.39 (r…" · outra
- "E6.40 (t…" · outra
- "E6.41 (q…" · outra
- "E6.42 (r…" · outra
- "E6.43 (t…" · outra
- "E6.44 (q…" · outra
- "E7.1 (n…" · outra
- "E7.2 (n…" · outra
- "E7.3 (n…" · outra
- "E7.4 (n…" · outra
- "E7.5 (n…" · outra
- "E7.6 (n…" · outra
- "E7.7 (t…" · outra
- "E7.8 (q…" · outra
- "E7.9 (s…" · outra
- "E7.10 (u…" · outra
- "E7.11 (u…" · outra
- "E7.12 (r…" · outra
- "E7.13 (n…" · outra
- "E7.14 (t…" · outra
- "E7.15 (q…" · outra
- "E7.16 (n…" · outra
- "E7.17 (n…" · outra
- "E7.18 (r…" · outra
- "E7.19 (s…" · outra
- "E7.20 (n…" · outra
- "E7.21 (u…" · outra
- "E7.22 (t…" · outra
- "E7.23 (t…" · outra
- "E7.24 (q…" · outra
- "E7.25 (t…" · outra
- "E7.26 (q…" · outra
- "E7.27 (s…" · outra
- "E7.28 (u…" · outra
- "E7.29 (t…" · outra
- "E7.30 (r…" · outra
- "E7.31 (n…" · outra
- "E7.32 (t…" · outra
- "E7.33 (r…" · outra
- "E7.34 (t…" · outra
- "E7.35 (t…" · outra
- "E7.36 (t…" · outra
- "E7.37 (q…" · outra
- "E7.38 (q…" · outra
- "E7.39 (u…" · outra
- "E7.40 (u…" · outra
- "E7.41 (t…" · outra
- "E7.42 (t…" · outra
- "E7.43 (s…" · outra
- "E7.44 (s…" · outra
- "E7.45 (t…" · outra
- "E7.46 (t…" · outra
- "E7.47 (n…" · outra
- "E7.48 (t…" · outra
- "E7.49 (q…" · outra
- "E7.50 (s…" · outra
- "E7.51 (n…" · outra
- "E7.52 (n…" · outra
- "E7.53 (t…" · outra
- "E7.54 (q…" · outra
- "E7.55 (r…" · outra
- "E7.56 (t…" · outra
- "E7.57 (q…" · outra
- "E7.58 (u…" · outra
- "E7.60 (s…" · outra
- "E7.61 (s…" · outra
- "E7.62 (n…" · outra
- "E7.63 (s…" · outra
- "E7.64 (n…" · outra
- "E7.65 (n…" · outra
- "E7.66 (s…" · outra
- "E7.67 (t…" · outra
- "E7.68 (n…" · outra
- "E7.69 (n…" · outra
- "E7.70 (s…" · outra
- "E7.71 (t…" · outra
- "E7.72 (t…" · outra
- "E7.73 (q…" · outra
- "E7.74 (t…" · outra
- "E7.75 (q…" · outra
- "E7.76 (u…" · outra
- "E7.77 (n…" · outra
- "E7.78 (s…" · outra
- "E7.79 (r…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `/home/rodrigoisensee/pedidos-assistente/plano-causa-raiz.md` · espera: contém 'O17'

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
