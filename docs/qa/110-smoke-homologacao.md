# Roteiro de smoke da homologação e da produção (pedido 110, E2.87)

Para rodar depois de cada promoção. Duas partes: **A** (pessoa não técnica, no navegador) e **B** (DevOps, com `curl`). Vale para dois ambientes; troque só o endereço:

| Ambiente | Endereço (`BASE`) |
|---|---|
| Homologação (cluster) | `https://metricas-dspd.homol.redeunifique.com.br` |
| Produção (P-110-28) | `https://metricas-dspd.prd.redeunifique.com.br` |

Fontes lidas (origin/develop, por `git show`): `web/src/app/router.tsx`, `rotas.ts`, `Rodape.tsx`, `AvisoDadosFicticios.tsx`, `RedirecionaSustentacao.tsx`, `features/apontamento/textos.ts`, `server/src/modulos/apontamento/rotas.ts`, `server/src/plataforma/saude.ts`; `docs/devops/110-lote5-imagem.md`; ADR 0020 revisão 7 (R7-1 a R7-5, branch `docs/110-adr-apontamento-hosts`). A variável `APONTAMENTO_HOSTS` ainda não existe na develop: os passos dela (A5, B4, B5) só valem quando `feature/110-apontamento-hosts` estiver promovida; antes disso, a aba Apontamento responde 421 pelo nome do cluster, o que **não** é defeito.

Resultado de cada passo: **OK** ou **FALHOU** (anote o passo e a tela; não tente consertar).

## A. Roteiro no navegador (sem conhecimento técnico)

Use uma janela anônima, para não depender de cache.

| # | O que fazer | O que deve acontecer |
|---|---|---|
| A1 | Abrir `BASE/` | Abre a **Visão geral**, com cabeçalho, menu e rodapé. Sem tela branca nem mensagem de erro. |
| A2 | No menu, clicar em **Operacional** (`/operacional`) | O painel abre com gráficos e números. |
| A3 | Clicar em **Tático** (`/tatico`) | O painel abre. |
| A4 | Clicar em **Estratégico** (`/estrategico`) | O painel abre. |
| A5 | Abrir `BASE/sustentacao` | A página vai sozinha para `/operacional?cadencia=sustentacao` e mostra o painel de **Sustentação** (não há item de menu próprio). |
| A6 | Abrir `BASE/operacional/apontamento` (aba Apontamento) | A aba carrega os cartões (capacidade, distribuição, diário) sem mensagem de erro. Se aparecer erro de acesso, FALHOU (ver B4 e B5). |
| A7 | Na aba Apontamento, procurar nomes de gente | Só aparecem rótulos como "Pessoa 1", "Pessoa 2", com a linha "Pessoas aparecem como 'Pessoa 1', 'Pessoa 2'...". **Nenhum nome real, e-mail ou texto de chamado** em nenhum painel. Um nome real em qualquer tela é falha crítica: pare e avise o dono. |
| A8 | Clicar em **Dados e coletas** (`/dados`), nas abas BusinessMap e Acelerato | Cada fonte aparece em sua aba, e a nota diz que as fontes nunca são somadas. Há data de última coleta recente. |
| A9 | Conferir o selo e o rodapé | **Dados reais** (esperado em produção e na homologação com coleta ativa): não aparece o selo "Dados fictícios" no cabeçalho, nem o texto "Dados fictícios gerados para validar a experiência" no rodapé, nem " · Dados fictícios" no título da aba do navegador. O rodapé mostra "Dados até <data>" atual. Se o selo aparecer onde deveria haver dado real (ou o contrário), FALHOU: o front está na fonte errada. |
| A10 | Abrir `BASE/ajuda` e `BASE/caminho-que-nao-existe` | A ajuda abre; o caminho inexistente mostra a página de "não encontrado" dentro do mesmo cabeçalho, sem tela branca. |

## B. Comandos para o DevOps

Defina `BASE` conforme a tabela. `-s` silencia; `-o /dev/null -w '%{http_code}\n'` imprime só o código. Nenhum comando abaixo escreve dado.

```
BASE=https://metricas-dspd.homol.redeunifique.com.br
```

### B1. Página inicial e painéis (o front serve o app e devolve `index.html` nas rotas)

```
for p in / /operacional /tatico /estrategico /dados /metricas /ajuda; do printf '%s ' "$p"; curl -s -o /dev/null -w '%{http_code}\n' "$BASE$p"; done
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' "$BASE/sustentacao"
```
Esperado: `200` em todas (a `/sustentacao` redireciona no navegador, no servidor também devolve o `index.html`, `200`).

### B2. Health (rota `/health` do nginx vai para a API; `live` não toca o banco, `ready` consulta o banco)

```
curl -s -w ' %{http_code}\n' "$BASE/health/live"
curl -s -w ' %{http_code}\n' "$BASE/health/ready"
curl -s -w ' %{http_code}\n' "$BASE/health"
```
Esperado: `{"status":"ok"} 200` nos três. `ready` com `503` e `BASE_INDISPONIVEL` = banco fora; `live` ok com `ready` 503 = API de pé e banco fora. Nunca desligue o ambiente por causa de `live`.

### B3. Front na porta 8080 com `API_UPSTREAM` (docs/devops/110-lote5-imagem.md, seção 3)

Dentro do cluster (ajuste o namespace e o nome do deployment do front):
```
kubectl -n <ns> get deploy,svc | grep -i web
kubectl -n <ns> exec deploy/<web> -- wget -qO- http://127.0.0.1:8080/ | head -c 200
kubectl -n <ns> exec deploy/<web> -- env | grep '^API_UPSTREAM='
kubectl -n <ns> exec deploy/<web> -- grep -nE 'proxy_pass|proxy_set_header Host' /etc/nginx/conf.d/default.conf
kubectl -n <ns> exec deploy/<web> -- id -u
```
Esperado: o HTML do app na 8080; `API_UPSTREAM=http://<servico-da-api>:3000`; no `default.conf` gerado, `proxy_pass` com esse valor (sem `${API_UPSTREAM}` literal) e `proxy_set_header Host $host;` com `$host` **literal** (se o `envsubst` apagou `$host`, FALHOU: a aba Apontamento passará a dar 421); usuário diferente de `0` (sem root). O Service/Ingress deve apontar para a **8080**, não para a 80.
Prova de que o upstream é lido na partida: o painel abre (A2) e `/health/ready` dá 200 (B2) usando só o valor da variável.

### B4. Aba Apontamento com `Host` cadastrado: 200

`APONTAMENTO_HOSTS` deve conter exatamente o nome do ambiente (`metricas-dspd.homol.redeunifique.com.br` na homologação; `metricas-dspd.prd.redeunifique.com.br` na produção). Confira sem imprimir segredo (a variável não é credencial):
```
kubectl -n <ns> exec deploy/<api> -- printenv APONTAMENTO_HOSTS
kubectl -n <ns> exec deploy/<api> -- printenv APONTAMENTO_NOMES
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' "$BASE/api/apontamento"
curl -s -D - -o /dev/null "$BASE/api/apontamento" | grep -i '^cache-control'
```
Esperado: `APONTAMENTO_HOSTS` com o nome do ambiente, sem IP e sem nome interno de serviço; `APONTAMENTO_NOMES` vazio ou `0`; `200 application/json`; `cache-control: no-store`. A consulta pode dar `400` se faltar filtro obrigatório; nesse caso use os parâmetros que a aba usa (abra a aba com as ferramentas do navegador e copie a URL de `/api/apontamento`). `421` aqui é FALHA (nome não cadastrado ou o proxy trocou o `Host`; R7-3).

### B5. Aba Apontamento com `Host` forjado: 421 sem corpo

Pelo ingress o `Host` forjado nem chega ao serviço (o ingress roteia por nome), então forje contra o **Service do front** (porta 8080), de dentro do cluster ou por `kubectl port-forward svc/<web> 18080:8080`:
```
curl -s -o /dev/null -w '%{http_code} corpo=%{size_download}\n' -H 'Host: forjado.exemplo.com' http://127.0.0.1:18080/api/apontamento
curl -s -o /dev/null -w '%{http_code} corpo=%{size_download}\n' -H 'Host: metricas-dspd.homol.redeunifique.com.br' -H 'Origin: https://forjado.exemplo.com' http://127.0.0.1:18080/api/apontamento
curl -s -o /dev/null -w '%{http_code} corpo=%{size_download}\n' -H 'Host: 10.0.0.1' http://127.0.0.1:18080/api/apontamento
curl -s -D - -o /dev/null -H 'Host: forjado.exemplo.com' http://127.0.0.1:18080/api/apontamento | grep -i '^cache-control'
```
Esperado: `421 corpo=0` nos três primeiros (Host forjado, Origin forjado, IP); o valor forjado não aparece em nenhuma resposta; `cache-control: no-store` também na 421. Com o `Host` cadastrado no lugar do forjado, volta `200` (B4). O 421 vale com `APONTAMENTO_NOMES` ligado ou desligado.
No log da API (`kubectl logs deploy/<api> | grep 'host-ou-origin-fora-da-lista'`) deve existir a linha de recusa, e **nenhuma** linha com `forjado.exemplo.com` nem query string.

### B6. Nenhum dado de pessoa na resposta (APONTAMENTO_NOMES desligado)

```
curl -s "$BASE/api/apontamento" | grep -oE '"(nomesReais|nome|email)"[^,}]*' | sort -u
curl -s "$BASE/api/apontamento" | grep -oE 'Pessoa [0-9]+' | sort -u | head -5
curl -s "$BASE/api/apontamento" | grep -ciE '[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,}'
```
Esperado: `"nomesReais":false`; sem chave `nome` nem `email` com valor real; rótulos `Pessoa n`; contagem de e-mails `0`. Qualquer nome ou e-mail real: falha crítica, pare e avise o dono (regra inviolável de dado de pessoa, ADR 0020).

### B7. Fonte e selo conferem com o ambiente

No navegador (A9) e, por comando, o selo de dado fictício é decidido pelo front em tempo de execução (fonte `mock` ou `api`). Conferência sem navegador:
```
curl -s "$BASE/" | grep -c 'Dados fictícios'
curl -s -o /dev/null -w '%{http_code}\n' "$BASE/api/v1/openapi.json"
```
Esperado: o HTML inicial não decide o selo; confie em A9. A segunda linha só serve para ver que o proxy `/api/` alcança a API (`200` ou `404` se a rota de documentação estiver desligada em produção; `502`/`504` = `API_UPSTREAM` errado).

## Critério de aprovação do smoke

Aprovado: A1 a A10 e B1 a B6 em OK, no ambiente promovido. Qualquer FALHOU: não promova o próximo degrau; registre o passo, o horário e o ambiente e devolva ao `tech-lead` (e ao `devops-engineer` se for B2, B3, B4 ou B5). Dado de pessoa visível (A7, B6) é falha crítica.

## Limites deste roteiro

- Não substitui a suíte (check-run `bateria` do CI nem E2E); é a verificação de ambiente depois da promoção.
- Não escreve nada em nenhum sistema; só leitura (GET e `kubectl exec` de leitura).
- Os nomes de namespace, deployment e Service do cluster são do DevOps e não estão neste repositório; troque os marcadores `<ns>`, `<web>`, `<api>`.
- Os passos B4 e B5 dependem de `feature/110-apontamento-hosts` estar na ponta promovida.
