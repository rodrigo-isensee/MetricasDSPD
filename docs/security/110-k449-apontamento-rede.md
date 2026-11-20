---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k449-apontamento-rede
commit: a61110e3f3260395a8706b31e5d7679bdc6686a2
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-20
---
# Segurança: correção do K-449, nome com hosts e rede indefinida e faixa com bits de host (E2.646)

Alvo lido: `git diff origin/develop...HEAD` na worktree `fix/110-k449-apontamento-rede`, em `a61110e3f` com base `7cc672f1`. São 5 arquivos (`rotas.ts`, `config.ts`, `faixas-ip.ts` e dois testes). O Revisar-sha do brief (`c3cba39`, `fix/098-a2-rotulos-origem`) é só o carimbo do selo e não contém esta correção. Por isso o `commit:` acima é o código que foi de fato lido.
Gatilhos: dado de pessoa (nome) na resposta HTTP, controle de acesso por origem, validação de configuração de rede.

## Resumo
A correção cumpre os três pontos do parecer anterior (E2.632, A1 = A2 do desenho e do review E2.293; A3 do review).
1. **O nome some com hosts preenchida e rede indefinida.** Em `rotas.ts:79-80`, `semHosts` só é verdadeiro com `hosts` ausente ou vazia. Com a rede indefinida, o nome sai só nesse caso, e em qualquer outro a rota falha fechada. Esse critério bate com `nomesAceitos` (`hosts.ts:8-9`), em que lista vazia e ausente dão o mesmo conjunto local, então a máquina do dono não muda. O teste `apontamento-rota.test.ts:835-847` é o caso 1 que pedi: Host oficial, 200, sem `MARCADOR_NOME`, `nomesReais` false, rótulos `Pessoa n`, log com o código e sem os dois IPs. Os testes `:848-855` são as contraprovas 2 e 3 (hosts ausente e vazia, nome aparece). O modelo de deps não tem outro estado ambíguo.
2. **A faixa com bits de host é recusada.** A nova verificação está em `faixas-ip.ts:17`. Sondei a função do head direto, só leitura (ver o detalhe): `10.1.2.3/8`, `172.16.0.1/12`, `192.168.0.1/16` e `10.244.1.0/16` (proxies, /16) dão `null`. `10.0.0.0/8`, `172.16.0.0/12`, `192.168.1.0/24`, `10.244.0.0/16` e `10.0.0.1/32` são aceitas. `blocoDeFaixas` (`faixas-ip.ts:25`) chama a mesma função, então o `!` continua coerente com a partida. Os três casos com bits de host entraram na tabela de `apontamento-config.test.ts:183`, para as duas variáveis.
3. **Sem vazamento.** O log da rota continua com texto e código fixos e sem endereço (`rotas.ts:81`). A mensagem de recusa da configuração é fixa (`config.ts:42`), e o mesmo laço de teste exige que ela contenha o nome da variável e não contenha o valor (`apontamento-config.test.ts:187-188`), inclusive nos três casos novos. Nenhum dado de pessoa entra em mensagem.

Suíte não rodada: o brief é só leitura, sem o gerenciador de pacotes. Vale o CI do PR da correção, que precisa ficar verde com os 3 testes novos de rota e os 6 casos novos de configuração.

## Achados
- A1 (recomendado) server/src/plataforma/faixas-ip.ts:5 · O comentário diz que mascara só recebe 8, 12 ou 16 e nunca 0, mas a linha 17 agora a chama com o prefixo da entrada (0 a 32); mascara(0) devolve 0xffffffff, não 0. Hoje inócuo (prefixo abaixo de 8 cai na linha 18); corrija o comentário ou trate p=0. Dono: node-backend.

## Sondas

## Detalhe dos achados
- **A1.** Evidência: `faixas-ip.ts:5-6` contra `faixas-ip.ts:17`. Na linguagem, o deslocamento usa só 5 bits da contagem, então `0xffffffff << 32` vale `0xffffffff`, e `mascara(0)` é a máscara /32, não /0. O invariante escrito no comentário deixou de valer com a correção. Caminho de ataque: nenhum hoje. Com prefixo 0, a linha 17 só compara o endereço consigo mesmo e passa, e a linha 18 recusa, porque nenhum bloco privado tem prefixo abaixo de 8 (a sonda confirma `10.0.0.0/0` e `0.0.0.0/0` como `null`). O risco é latente: uma reordenação ou reuso futuro de `mascara` herdaria a premissa falsa num filtro de segurança. Severidade: baixa. Correção mínima, uma das duas: (a) trocar o comentário para "p de 0 a 32; p=0 devolve a máscara cheia, e a linha 18 recusa prefixo < 8"; ou (b) `const mascara = (p) => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);`. Esforço P. Dono: node-backend. Não bloqueia (`R-REVIEW`); volta antes do merge.
- **Sonda de apoio** (prova o item 2 do resumo, não um bloqueante, por isso fora do bloco `## Sondas`): um script na área temporária importou `server/src/plataforma/faixas-ip.ts` do head e chamou `faixaPrivada` com as onze entradas citadas. O resultado bate com o descrito acima.

## Riscos aceitos e ferramentas
Sem risco aceito. Os casos residuais do parecer E2.632 seguem como estavam: (a) LAN com `APONTAMENTO_REDE_LOCAL`, por decisão do dono; (b) `APONTAMENTO_PUBLICACAO_LOOPBACK=1` num cluster, coberto pela NetworkPolicy (A7 do desenho, devops). Esta correção não os altera, e nenhum deles é regressão. Ferramentas: leitura do diff e execução local da função pura pelo runtime da stack. Não rodei varredura de segredos nem de dependências, porque o delta não toca dependência nem configuração versionada.
