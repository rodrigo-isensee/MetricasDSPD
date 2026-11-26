import { CabecalhoPainel } from '@/components/ui'
import { useCriterios, useDataReferencia, useFonte } from '@/data'
import { JANELA_PERCENTIS_PADRAO } from '@metricas-dspd/contratos'
import { fmtData, textoJanela } from '@/lib/formatar'
import { Link } from 'react-router'
import { TERMOS, type Termo } from '@/content/termos'
import { SecaoCatalogo } from '@/features/catalogo/CatalogoPage'

const GRUPOS: readonly { grupo: Termo['grupo']; titulo: string }[] = [
  { grupo: 'numeros', titulo: 'Como lemos os números' },
  { grupo: 'fluxo', titulo: 'Termos do fluxo' },
]

const INDICE: readonly { id: string; rotulo: string }[] = [
  { id: 'regras', rotulo: 'Regras de uso' },
  { id: 'percentis', rotulo: 'Percentis' },
  { id: 'resumo', rotulo: 'Resumo do Operacional' },
  { id: 'glossario', rotulo: 'Glossário' },
  { id: 'catalogo', rotulo: 'Catálogo de métricas' },
  { id: 'criterios', rotulo: 'Mudanças de critério' },
]

function Ancora({ id, children }: { id: string; children: string }) {
  return (
    <Link to={`#termo-${id}`} data-link-em-frase className="text-acento underline">
      {children}
    </Link>
  )
}

/** Ajuda: regras de uso, como lemos os números, fontes, glossário e mudanças de critério (#criterios). */
export default function AjudaPage() {
  const data = useDataReferencia()
  const ficticios = useFonte().tipo === 'mock'
  const criterios = useCriterios().data ?? []
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <CabecalhoPainel
        titulo="Ajuda"
        pergunta="Como ler os painéis: regras de uso, leitura dos números, catálogo de métricas e mudanças de critério."
        dataCorte={data}
        slug="ajuda"
        copiarLink={false}
      />
      <nav aria-label="Nesta página">
        <h2 className="text-lg font-bold">Nesta página</h2>
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
          {INDICE.map((i) => (
            <li key={i.id}>
              <Link to={`#${i.id}`} className="alvo inline-flex items-center text-acento underline">
                {i.rotulo}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section>
        <h2 className="text-lg font-bold">Como ler os painéis</h2>
        <p>
          Cada gráfico responde a uma pergunta. Procure primeiro a faixa &quot;Pede atenção&quot;.
          Cada cartão mostra de quantos itens vem o número e traz uma nota com o cálculo.
        </p>
      </section>
      <section id="regras" tabIndex={-1} className="outline-none">
        <h2 className="text-lg font-bold">Regras de uso</h2>
        <p>
          Nenhuma métrica deste sistema serve para avaliar pessoas. Não há visão por pessoa,
          ranking, meta individual nem comparação entre equipes. Os filtros por equipe recortam; não
          comparam.
        </p>
      </section>
      <section id="percentis" tabIndex={-1} className="outline-none">
        <h2 className="text-lg font-bold">Percentis, em linguagem simples</h2>
        <p>
          Imagine 100 entregas ordenadas da mais rápida para a mais lenta. A 50ª é o P50; a 85ª, o
          P85; a 95ª, o P95. Se o P85 é 9 dias úteis, 85 das 100 entregas levaram 9 dias úteis ou
          menos.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold">Como lemos os números</h2>
        <p>
          Usamos <Ancora id="p50">P50</Ancora>, <Ancora id="p85">P85</Ancora> e{' '}
          <Ancora id="p95">P95</Ancora> numa <Ancora id="janela">janela móvel</Ancora> de{' '}
          {textoJanela(JANELA_PERCENTIS_PADRAO)}, com{' '}
          <Ancora id="minimo-20">aviso de amostra pequena</Ancora> e{' '}
          <Ancora id="media">média</Ancora> nunca sozinha. O tempo do fluxo de projeto é em{' '}
          <Ancora id="dias-uteis">dias úteis</Ancora>; o da Sustentação, em{' '}
          <Ancora id="horas-uteis">horas úteis</Ancora> (nas prioridades P4 e P5 do chamado, em dias
          úteis).
        </p>
      </section>
      <section id="resumo" tabIndex={-1} className="outline-none">
        <h2 className="text-lg font-bold">Resumo do Operacional</h2>
        <p>
          O Resumo é a primeira tela do Operacional: uma leitura rápida em dois blocos, um por fonte
          (fluxo de projeto, do BusinessMap, e Sustentação, do Acelerato), sem somar nem comparar os
          dois. Os números usam a janela de {textoJanela(JANELA_PERCENTIS_PADRAO)} e a tendência
          mostra os últimos 6 meses fechados, cada ponto com a janela de{' '}
          {textoJanela(JANELA_PERCENTIS_PADRAO)} até o fim do mês. Mês com poucos itens aparece com
          o aviso de amostra pequena e o número de itens. O Resumo não tem filtros e não é uma
          métrica: os detalhes estão nas visões Diária, Semanal e Sustentação.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-bold">Fontes</h2>
        <p>
          BusinessMap (fluxo de projeto) e Acelerato (sustentação) nunca se misturam.
          &quot;Incidente&quot; e &quot;Requisição&quot; no fluxo são tipos de card do BusinessMap;
          não têm relação com os chamados do Acelerato, que só aparecem na visão Sustentação do
          Operacional.
        </p>
      </section>
      <section id="glossario" tabIndex={-1} className="outline-none">
        <h2 className="text-lg font-bold">Glossário</h2>
        {GRUPOS.map(({ grupo, titulo }) => (
          <div key={grupo}>
            <h3 className="mt-2 font-semibold">{titulo}</h3>
            <dl className="m-0 grid gap-2 text-sm">
              {TERMOS.filter((t) => t.grupo === grupo).map((t) => (
                <div key={t.id} id={`termo-${t.id}`} tabIndex={-1} className="outline-none">
                  <dt className="font-semibold">{t.rotulo}</dt>
                  <dd className="m-0 text-texto-2">{t.curto}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </section>
      <SecaoCatalogo />
      <section id="criterios" tabIndex={-1} className="outline-none">
        <h2 className="text-lg font-bold">Mudanças de critério</h2>
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">Mudanças de critério de cálculo</caption>
          <thead>
            <tr>
              <th scope="col" className="text-left">
                Data
              </th>
              <th scope="col" className="text-left">
                O que mudou
              </th>
              <th scope="col" className="text-left">
                Onde afeta
              </th>
            </tr>
          </thead>
          <tbody>
            {criterios.map((c) => (
              <tr key={c.id} className="border-t border-borda">
                <td className="py-1">{fmtData(c.data)}</td>
                <td>{c.descricao}</td>
                <td>{c.afeta.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section>
        <h2 className="text-lg font-bold">Sobre os dados</h2>
        <p>
          {ficticios
            ? 'Dados fictícios gerados com semente fixa.'
            : 'Dados das coletas do BusinessMap e do Acelerato.'}{' '}
          Data de referência: {data ? fmtData(data) : '…'}.
        </p>
      </section>
    </div>
  )
}

export const handle = { titulo: 'Ajuda' }
