# K-515: revisão de UX do mapa motivo -> frase

Pedido 112, etapa E1.289. Branch `fix/112-k515-motivo-comum`, head `b925d810`. Tudo abaixo é `lido` no código (`web/src/lib/fraseDoMotivo.ts`, os usos em `web/src`, `EstadoSemDadoReal.tsx`, `CartaoO12.tsx`, `packages/contratos/src/origem.ts`) contra `docs/ux/112-k508-k510.md`. Nada foi rodado nem medido no navegador; nenhum teste executado (só leitura).

## Veredito

Aprovado, sem achado crítico, alto nem médio. Dois achados baixos, nenhum bloqueia a entrega.

## As quatro frases novas

| Motivo               | Frase na tela                                                                         | Parecer                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| O8, régua de tamanho | "Aguardando a régua de tamanho aprovada: nenhum card tem tamanho pela régua do time." | Boa. Diz o que falta e o estado ("aguardando"). "Do time" é o time, não pessoa. "Card" é o termo do quadro. |
| O27                  | "Aguardando a carga do campo Causa Raiz dos bugs do BusinessMap."                     | Boa. Nomeia o campo e a fonte; sem pessoa.                                                                  |
| Fluxos do PROC       | "Os fluxos de problema ainda não foram carregados."                                   | Serve. Ver B1 (leve ambiguidade de "fluxos de problema").                                                   |
| Cálculo não definido | "O cálculo desta métrica ainda não foi definido para o Acelerato."                    | Boa. Nomeia a fonte; sem jargão técnico.                                                                    |

Sem sigla técnica (`ref_dominio`, `fluxo_proc`, `ac:ref-sync`, `ac:reprojetar-escala`) em nenhuma das quatro; o texto do contrato que citava essas ações do dono não chega à tela.

## Atribuição a pessoa

Nenhuma frase do mapa atribui nada a pessoa, a papel nem a time específico (a régua "do time" é um artefato, não avaliação). O texto montado no `CartaoO12` ("O prazo do card diz quando venceu, não de quem foi o atraso") também não atribui: é uma ressalva contra a leitura individual. Sem ranking, meta nem comparação. Conforme a regra inviolável do projeto.

## A frase genérica serve

"Ainda não foi definido de onde vêm os dados desta parte." Serve como rede de segurança: não repete texto técnico, é verdadeira para qualquer motivo desconhecido e já foi aceita no `112-k508-k510.md` (CA-3). Ressalva já registrada lá: na página inteira "desta parte" fica levemente impreciso; segue aceito. Consequência a saber (B2): a frase também cobre, por queda, qualquer motivo novo que alguém acrescente ao contrato sem entrar no mapa.

## Cartões e uso no código

- Todos os pontos de exibição passam o motivo por `fraseDoMotivo`: `VisaoGeralPage` (parte e página inteira), `NumeroChave`, `TendenciaFluxo`, `TendenciaSustentacao`, `CartaoMetrica`, `fluxo.tsx` (O8), `sustentacao.tsx` (O17, com `?? MOTIVO_FONTE_REAL_NAO_DEFINIDA`). Atende CA-5 do 112-k508-k510 (um único mapa).
- `CartaoO12` monta a própria frase em português e não passa pela função, como a especificação decidiu (passar texto pronto devolveria a genérica). Coerente.
- Estrutura do bloco igual à especificada: ícone de informação, "Sem dado real", "Motivo: <frase>", `role="status"`, sem "Tentar de novo". Ícone mais texto, não depende só de cor.
- O parecer não cobre a medida de contraste nem leitor de tela: `lido`, sem medição; o QA mede (`@axe`).

## Achados

### Baixo

- **B1: "fluxos de problema" pode soar vago.** Em `fraseDoMotivo.ts:27`. Quem não conhece o PROC pode ler "fluxos de problema" como "fluxos com problema". Correção sugerida: "Os fluxos do Registro de Problema ainda não foram carregados." (o nome já aparece em `MOTIVO_S11_CONVERSAO_SEM_DADO_REAL`, então o usuário o conhece). Ajuste de uma linha e do teste que a afirma; opcional.
- **B2: comentário e motivos que não seguem a regra "sem número".** Em `fraseDoMotivo.ts:19`, o comentário diz "sem jargão e sem número", mas as entradas O26 (datas e "12 semanas") e O17/S11 entram com o texto do contrato. Os textos em si são frases de usuário e estão corretos; o comentário é que promete mais do que o mapa entrega. Correção: tirar "e sem número" do comentário. Risco relacionado, não é defeito hoje: nenhum teste garante que um motivo novo do contrato entre no mapa (cai na genérica sem aviso). Sugestão ao tech-lead, fora desta entrega: teste que percorra os `MOTIVO_*` exportados de `origem.ts` que podem chegar à tela e confirme a entrada no mapa.

## Critérios de aceite

Os `CA-1` a `CA-5` de `docs/ux/112-k508-k510.md` seguem valendo e esta entrega não os altera; a rastreabilidade é do QA. As frases novas não têm `CA-n` próprio; sugestão: o QA afirmar o texto exato de cada uma das quatro no teste do mapa (`fraseDoMotivo`).

Melhoria vista: nenhuma.
