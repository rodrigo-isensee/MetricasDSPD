---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k449-apontamento-rede
commit: a61110e3f3260395a8706b31e5d7679bdc6686a2
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-449, nome oculto com hosts e rede indefinida; faixa sem bits de host (pedido 110, E2.644)

Esta instância não escreveu a mudança e fez um review independente, só de leitura. Li `git diff origin/develop...a61110e3f` na worktree `k449-apontamento-rede`, com base em `7cc672f1f`, igual ao Base-sha. São 5 arquivos (+29/−4) num commit só. A referência é o parecer de segurança da E2.632, achado A1 (o A2 do desenho e do review E2.293), mais o A3 do review E2.293 (bits de host). Também valem a ADR 0020 R8-1 e R8-2 e as regras invioláveis do `CLAUDE.md`. Código de produção: 4 linhas líquidas, bem abaixo do teto H1, e um comportamento só (falha fechada na conferência de origem).

## Parecer
**Aprovado.** A correção aplica, palavra por palavra, a correção mínima que o parecer de segurança pediu, e os três testes que ele pediu estão lá.

- **Rota (`rotas.ts:78-80`).** Com `rede` indefinida, o nome só sai se `hosts` estiver ausente ou vazia (`semHosts`). Com `rede` definida, nada muda e vale a `clienteNaRedeInterna`. A expressão continua presa a `deps.nomesReais &&`: com o interruptor desligado, nada muda e o log não sai (linha 81).
  - **Máquina do dono.** Hoje `APONTAMENTO_HOSTS` não existe nela, então `deps.hosts === undefined`, `semHosts` vale verdadeiro e o nome aparece como antes. O teste parametrizado (`apontamento-rota.test.ts:848-855`) cobre `hosts` ausente e `[]`, com `Host: localhost`. Com `[]`, `nomesAceitos` (`hosts.ts:8`) continua aceitando os nomes locais, e o pedido chega ao handler.
  - **Hosts sem rede.** O teste novo (`apontamento-rota.test.ts:835-847`) usa `Host` igual ao nome oficial, que passa pelo `onRequest`, e as mesmas origens do describe. O resultado é 200, sem `MARCADOR_NOME`, com `nomesReais: false`, rótulos `^Pessoa \d+$` e o código `nome-oculto-fora-da-rede` no log. Isso mata o mutante óbvio: com a linha antiga (`rede === undefined ||`), o nome apareceria e o teste ficaria vermelho.
- **Log sem dado de pessoa nem IP.** A chamada da linha 81 não mudou: `{ codigo: 'nome-oculto-fora-da-rede' }` e uma mensagem fixa, sem endereço, cabeçalho nem nome. O teste novo confere que nenhum dos dois IPs do pedido aparece no log capturado (nível `info`, o mesmo destino do `buildApp`).
- **Faixas (`faixas-ip.ts:16-17`).** A faixa com bits de host ligados agora é recusada, e não mais aceita como a rede inteira. Conferi com sondas no `faixaPrivada` do commit (node 24, `--experimental-strip-types`, sem pnpm). As configurações válidas de hoje continuam aceitas:
  - os valores dos testes e da decisão do dono: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` e `10.244.0.0/16` (com mínimo 16);
  - o `/32` da contraprova S-B da ficha (`10.1.2.3/32`, com mínimo 0 e com mínimo 16);
  - `10.20.0.0/15`.

  As faixas com bits de host são recusadas: `10.1.2.3/8`, `172.16.0.1/12`, `192.168.0.1/16` e `10.21.0.0/15` dão `null`. O `blocoDeFaixas` (`:25`) usa `faixaPrivada(item, 0)!`, mas só a entrada `api.ts:18` o chama, depois do `carregarConfigApi`. Os testes chamam `criarRede` só com endereços de rede. Por isso a asserção `!` não estoura com configuração válida.
- **Mensagem (`config.ts:42`).** Ela é fixa e não interpola o valor. O laço de recusa (`apontamento-config.test.ts:183-187`) ganhou três casos de bits de host, para as duas variáveis, e afirma que o valor não aparece na mensagem.
- **Ferramenta.** Não há PR nem push deste head, então a suíte, o lint e a tipagem ficam para o CI do PR, como manda a regra. Não rodei o pnpm (restrição do brief). Esse CI verde é condição do merge.

## Achados
- A1 (recomendado) server/src/plataforma/faixas-ip.ts:5 · Comentário desatualizado: "p só é 8, 12 ou 16, nunca 0". Agora `mascara(prefixo)` recebe de 0 a 32, e com 0 devolve 0xffffffff (o deslocamento em JS é módulo 32). O /0 nunca passa, porque o bloco privado recusa, mas o comentário engana: atualize-o.
- A2 (recomendado) server/tests/apontamento-config.test.ts:192 · Nenhum teste prova que um /32 com IP de máquina (S-B da ficha, ex. `10.1.2.3/32`) é aceito. Um mutante que use a máscara do bloco no lugar da do prefixo passaria verde e quebraria a contraprova. Acrescente esse caso aceito.
