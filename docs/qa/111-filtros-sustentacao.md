---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-graficos-muitas-categorias
commit: 7d881b4fe44e759d2bd3ac9e318c534f4331c4e7
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# 111 E4.6 - Filtros da Sustentação não carregam (diagnóstico)

Relato do dono: "Filtros de sustentacao nao estao carregando" (homologação, front com K-436, F2, F9c e K-448; back na 0.4.0).

## Veredito
Reproduzido na camada de contrato, sem navegador. Com o mock os filtros carregam; com a forma de resposta do back 0.4.0 a validação do front recusa a resposta e os filtros ficam em erro.

## Onde os filtros buscam os dados
- Rota: `GET /api/v1/filtros/acelerato` (`web/src/data/http/HttpFonteMetricas.ts:120-127`, `opcoesFiltro`).
- Validação: `opcoesFiltroSustentacaoSchema` de `@metricas-dspd/contratos`, que é `.strict()` (chave desconhecida = `RESPOSTA_INVALIDA`, linhas 85-91 do mesmo arquivo).
- Hook: `useOpcoesFiltro` (`web/src/data/useMetrica.ts:77`) chamado por `useBase` (`web/src/features/filtros/useFiltros.ts:77`); falha vira `opcoesErro`, e `BarraFiltros` mostra o erro com "Tentar de novo".
- Tela: Operacional, visão Sustentação (`features/sustentacao/VisaoSustentacao.tsx`, prefixo `sust_`).

## Causa provável
- Back (origin/develop, 0.4.0): commit `12da5aa6` (20/11 02:58, "recorte vigente nas opções do Acelerato", K-215). `server/src/modulos/referencia/servico.ts:46-47` acrescenta `recorte: {organizacoes, tipos, equipes}` à resposta de `/filtros/acelerato` (omitido só se alguma lista está vazia). `packages/contratos/src/referencia.ts` da origin/develop declara `recorte` opcional.
- Front: `web/package.json:25,37,38` fixa contratos, metricas e mock em **0.3.0** (último ajuste: `06e8f3e`, 19/11). O 0.3.0 instalado em `web/node_modules/@metricas-dspd/contratos/dist/referencia.js:19-26` não tem `recorte` e é `.strict()`.
- Prova (leitura do pacote instalado, `safeParse` do schema): sem `recorte` = `true`; com `recorte` = `false`, `unrecognized_keys ["recorte"]`.
- Os commits de hoje no front (K-436 `f92cb40`, F2 `c580e9e`, F9c `2c2ebfe`, K-448) não tocam `data/` nem `features/filtros` de forma que mude essa validação: o `git log` de hoje em `data/`, `features/filtros` e `features/sustentacao` só traz `2fe0530` (F9b), `ec5c31f` (110, Sustentação para todos os times), `cf1c36a` e anteriores, nenhum mexe no schema. O gatilho é a combinação: back na 0.4.0 com `recorte` + pacote 0.3.0 no front. O Fluxo (`/filtros/businessmap`) não é afetado, porque o 0.4.0 não acrescenta chave nova a ele (`setores` já existe no 0.3.0). Isso bate com o relato (só a Sustentação).
- Não confirmado: o corpo real devolvido pela homologação (sem acesso à rede nem ao ambiente). A confirmação definitiva é um `curl` em `/api/v1/filtros/acelerato` na homologação, que deve trazer `recorte`, e o `console.error('Resposta fora do contrato', '/filtros/acelerato', <id>)` no navegador.

## Quem corrige
`react-frontend`: subir `@metricas-dspd/{contratos,metricas,mock}` para 0.4.0 no `web/package.json` e no lock (ou tornar o front tolerante a chave nova, decisão do tech-lead; a recomendação do contrato é subir o pacote). Não corrigido aqui.

## Teste que reproduz (não gravado em `web/`, por instrução de não editar `web/`)
Sugestão de arquivo: `web/src/data/http/filtros-sustentacao-recorte.test.ts`. Hoje falha com `ErroApi RESPOSTA_INVALIDA`; passa depois do bump para 0.4.0.

```ts
import { describe, expect, it, vi } from 'vitest'
import { MockFonteMetricas } from '../mock/MockFonteMetricas'
import { HttpFonteMetricas } from './HttpFonteMetricas'

describe('E4.6: /filtros/acelerato na forma do back 0.4.0', () => {
  it('as opções da Sustentação com `recorte` carregam', async () => {
    const base = await new MockFonteMetricas().opcoesFiltro('acelerato')
    const resposta04 = {
      ...base,
      recorte: { organizacoes: ['Org A'], tipos: ['Incidente'], equipes: ['Time 1'] },
    }
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(resposta04), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'X-Request-Id': 'req-12345678' },
      }),
    )
    const r = await new HttpFonteMetricas({ fetchImpl }).opcoesFiltro('acelerato')
    expect(r.equipes).toStrictEqual(base.equipes)
  })
})
```

Evidência equivalente executada (leitura do pacote instalado): `sem recorte true` / `com recorte (0.4.0) false [{"code":"unrecognized_keys","keys":["recorte"],"path":[]}]`.

## Severidade
Alta: o filtro da Sustentação (equipe, prioridade, período) fica indisponível na homologação, sem contorno pela tela. Risco de a mesma classe pegar a main quando o back 0.4.0 subir com o front em 0.3.0.
