Agente destino: forge:software-architect
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E4.2

## Objetivo
K-671: desenho curto do recorte de frente pelos filtros de equipe e setor.

## Entregar
- "E4.2 (software-architect): K-671, desenho curto do recorte de frente e projeto pelos filtros de equipe e setor no T7, T9 e EI_FL2 (SUS-8), com o que for decisão do dono separado como pergunta." (E4.2)
- (E4.2) (E3) Leia SUS-8 em docs/architecture/118-varredura-de-sentido.md (o documento é seu): frente e projeto não têm equipe e o quadro 35 está fora do dicionário de setores, então os filtros de equipe e setor zeram T7, T9 e EI_FL2. Escreva um desenho curto em docs/architecture/118-k671-recorte-frente.md: o que o código faz hoje, as opções (por exemplo, ignorar o filtro nesses cartões com aviso na tela, ou ligar a frente às equipes pelas stories filhas), custo e risco de cada uma, a sua recomendação e os lotes. Separe o que é decisão do dono como pergunta com opções 1a e 1b e a recomendada. Lembre: nenhuma comparação entre times. Só documento, sem commit.
- (E4.2) O conserto fica para lotes depois. (E1) (E2) (E4) (E5) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E4.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E4.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/architecture/118-varredura-de-sentido.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
