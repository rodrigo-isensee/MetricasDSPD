Agente destino: forge:software-architect
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E5.35

## Objetivo
Desenho curto do K-705: EI-SUST em três partes.

## Entregar
- "E5.35 (software-architect): desenho curto do K-705, EI-SUST em três partes (decisão do dono P-705-1 = 1a)." (E5.35)
- (E5.35) (E3) (E5) Decisão do dono P-705-1 = 1a (bloco Decisões do pedido, 26/11): o EI-SUST (espera invisível da Sustentação) passa a mostrar três partes, fila inicial, tempo do time e espera do solicitante, sem índice único de fora da gestão; muda o cartão, com data marcada. Partindo do diagnóstico docs/tecnica/118-k705-diagnostico.md e das suas suposições P-EI (documento de arquitetura do EI), escreva docs/architecture/118-k705-ei-sust-tres-partes.md: quais etapas do Acelerato vão para cada parte (o que já está decidido e o que é suposição), o contrato (campos novos, compatibilidade pela política de mudança), a versão de critério e o afeta, os lotes (biblioteca, contrato, tela com a frase 100% fora sumindo, K-717) e o que for decisão do dono como pergunta com opções. Acelerato nunca se mistura com BusinessMap. Leitura e escrita de documento só. Sem commit.
- (E5.35) O código vem depois. (E1) (E2) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.35` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até fb8aa5735a0927bcae2628ccd3396097de0695bd09006cb988208ee2a172f1dd (16 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- aplicáveis a E5.35 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-26 16:48): P-118-D, dono 26/11 via assistente: o E5 mostra a previsão do portfólio (54 frentes restantes, quando terminam) e não publica data por projeto enquanto não houver como dividir a vazão; some o 1 semana por projeto (versão de critério datada) → "4a: o E5 mostra a previsão do portfólio e não publica data por projeto" · atributos: confere=seguro; forge=0.47.18
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/tecnica/118-k705-diagnostico.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
