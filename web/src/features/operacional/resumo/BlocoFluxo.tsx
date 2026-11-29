import { useMemo } from 'react'
import { FaixaAtencao, estadoFaixa } from '@/components/ui'
import { useFiltros } from '@/features/filtros'
import { useMetrica } from '@/data'
import { itensDiaria, itensSemanal } from '../atencao'
import { ROTULO_VISAO } from '@/features/navegacao/visao'
import { Link } from 'react-router'
import { textoPeriodoCurto } from '@/features/filtros/paineis'
import { BlocoResumo } from './BlocoResumo'
import { FILTROS_FLUXO_RESUMO, filtrosTendencia, useReferenciaDasTendencias } from './consultas'
import { useDestinoDaVisao, useDestinoNaVisao } from './destinos'
import {
  ROTULO_NUMERO,
  alertasDoResumo,
  numeroAcimaP95,
  numeroP85,
  numeroVazao,
  numeroVencidosInternos,
  type NumeroModelo,
} from './modelo'
import { FiltroEquipeBloco } from './FiltroEquipeBloco'
import { AvisoSetorAtivo } from './AvisoSetorAtivo'
import { FiltroSetorBloco } from './FiltroSetorBloco'
import { NumeroChave } from './NumeroChave'
import { TendenciaFluxo } from './TendenciaFluxo'

function ConteudoFluxo() {
  const uso = useFiltros('operacional')
  // O Resumo usa os padrões; só a equipe e o setor do bloco vêm da URL (a leitura é a dos outros painéis de fluxo).
  // Sem setor escolhido o objeto não ganha a chave: as consultas seguem as mesmas da Diária e da Semanal (cache).
  const setor = uso.filtros.setor
  const f = useMemo(
    () => ({
      ...FILTROS_FLUXO_RESUMO,
      ...(setor && setor.length > 0 ? { setor } : {}),
      equipe: uso.filtros.equipe,
    }),
    [uso.filtros.equipe, setor],
  )
  const destinoDe = useDestinoNaVisao()
  const destinoVisao = useDestinoDaVisao()
  const referencia = useReferenciaDasTendencias()
  const qO3 = useMetrica('O3', f)
  const qO4 = useMetrica('O4', f)
  const qO2 = useMetrica('O2', f)
  const qO12 = useMetrica('O12', f)
  // Os demais alimentam só o "Pede atenção" (as mesmas consultas da Diária e da Semanal).
  const qBL = useMetrica('BLOQUEADOS', f)
  const qO1 = useMetrica('O1', f)
  const qO10 = useMetrica('O10', f)
  const todas = [qO3, qO4, qO2, qO12, qBL, qO1, qO10]
  // A tendência só dispara depois dos números e dos alertas do bloco (resolvidos, com sucesso ou não).
  const qT = useMetrica(
    'TENDENCIA_FLUXO',
    filtrosTendencia(referencia.dataReferencia, f.equipe, setor),
    {
      habilitada: referencia.pronta && todas.every((q) => q.estado !== 'carregando'),
    },
  )
  const itens = alertasDoResumo(
    [
      ...itensDiaria(qO2.dados, qBL.dados, qO1.dados),
      ...itensSemanal(qO3.dados, qO10.dados, qO12.dados),
    ].map((i) => ({ ...i, para: destinoDe(i.para) })),
  )
  const { estado, recarregar } = estadoFaixa([qO2, qBL, qO1, qO3, qO10, qO12])
  const numeros: {
    q: {
      estado: Parameters<typeof NumeroChave>[0]['estado']
      erro?: Error | null
      recarregar: () => void
    }
    modelo: NumeroModelo | null
    id: NumeroModelo['id']
    codigo: string
    rotulo: string
  }[] = [
    {
      q: qO3,
      modelo: qO3.dados ? numeroP85(qO3.dados) : null,
      id: 'p85',
      codigo: 'O3',
      rotulo: ROTULO_NUMERO.p85,
    },
    {
      q: qO4,
      modelo: qO4.dados ? numeroVazao(qO4.dados) : null,
      id: 'vazao',
      codigo: 'O4',
      rotulo: ROTULO_NUMERO.vazao,
    },
    {
      q: qO2,
      modelo: qO2.dados ? numeroAcimaP95(qO2.dados) : null,
      id: 'acima-p95',
      codigo: 'O2',
      rotulo: ROTULO_NUMERO['acima-p95'],
    },
    {
      q: qO12,
      modelo: qO12.dados ? numeroVencidosInternos(qO12.dados) : null,
      id: 'vencidos-internos',
      codigo: 'O12',
      rotulo: ROTULO_NUMERO['vencidos-internos'],
    },
  ]
  return (
    <>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <FiltroSetorBloco uso={uso} />
        <FiltroEquipeBloco bloco="fluxo" uso={uso} />
      </div>
      <AvisoSetorAtivo bloco="fluxo" uso={uso} />
      <FaixaAtencao
        nivel="h3"
        titulo="Pede atenção · Projetos (BusinessMap)"
        vazio="Nada pede atenção nos projetos agora."
        janela={`Olhando as últimas ${textoPeriodoCurto(f.periodo)}`}
        itens={itens}
        estado={estado}
        onTentarDeNovo={recarregar}
        reserva={{ mobile: 448, desktop: 192 }}
      />
      <dl className="m-0 grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="numeros-fluxo">
        {numeros.map((n) => (
          <NumeroChave
            key={n.id}
            id={n.id}
            codigo={n.codigo}
            rotulo={n.rotulo}
            estado={n.q.estado}
            erro={n.q.erro}
            modelo={n.modelo}
            onTentarDeNovo={n.q.recarregar}
          />
        ))}
      </dl>
      <TendenciaFluxo q={qT} qO3={qO3} />
      <p className="flex flex-wrap items-center gap-4 text-sm">
        <Link
          to={destinoVisao('semanal')}
          className="alvo inline-flex items-center rounded-md bg-acento px-3 py-1.5 font-semibold text-acento-texto"
        >
          Abrir a aba {ROTULO_VISAO.semanal}: prazos e entregas em detalhe
        </Link>
        <Link
          to={destinoVisao('diaria')}
          className="alvo inline-flex min-h-11 items-center py-1.5 text-acento underline"
        >
          Abrir a aba {ROTULO_VISAO.diaria}: o que pede atenção hoje
        </Link>
      </p>
    </>
  )
}

/** Bloco "Projetos em andamento · BusinessMap" do Resumo: alertas, números-chave, tendência e links. Só o BusinessMap. */
export function BlocoFluxo() {
  return (
    <BlocoResumo
      id="resumo-fluxo"
      titulo="Projetos em andamento · BusinessMap"
      dominio="businessmap"
      painel="operacional"
      reserva={{ mobile: 1890, desktop: 950 }}
    >
      <ConteudoFluxo />
    </BlocoResumo>
  )
}
