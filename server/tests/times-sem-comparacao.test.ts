import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { consultaApontamentoSchema } from '@metricas-dspd/contratos';
import { describe, expect, it } from 'vitest';

const RAIZ = new URL('../src', import.meta.url).pathname;
const arquivos = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? arquivos(join(dir, e.name)) : e.name.endsWith('.ts') ? [join(dir, e.name)] : []));

describe('tabela de times: só filtro, nunca comparação entre times (regra inviolável do CLAUDE.md; data-model §9)', () => {
  it('só o projetor do coletor (F4, para gravar a equipe) e, na F6, dois repositórios da API (só filtro) tocam ref_time e ref_time_workflow', () => {
    const usam = arquivos(RAIZ).filter((a) => /ref_time/.test(readFileSync(a, 'utf8'))).map((a) => a.slice(RAIZ.length + 1));
    // `db/grants.ts` só lista `registrado_por` em COLUNAS_FORA_DA_API. F4 do plano 052: o projetor (papel `dspd_coletor`, fora da API) lê
    // as duas tabelas só para gravar `dim_card.equipe`, que continua filtro, no instante do evento (U-2).
    // F6 do plano 052: a API lê a tabela de times só para o FILTRO de equipe do painel operacional real (`referencia/repositorio.ts`: lista dos times
    // ativos) e para dar o time à coluna (`metricas/repositorio.ts`: detalhe do O1 por coluna). Nenhum dos dois agrupa, conta nem ordena por time.
    // Pedido 059 (K-193): o escopo do worklog da aba Apontamento exclui os cards de workflow "fora de todo cálculo" (H-7) com um NOT EXISTS na
    // referência vigente (`apontamento/gravacao.ts`); nada agrupa, conta nem compara por time (teste abaixo).
    expect(usam).toEqual(['modulos/businessmap/apontamento/gravacao.ts', 'modulos/businessmap/projetor.ts', 'modulos/metricas/repositorio.ts', 'modulos/referencia/repositorio.ts', 'plataforma/db/grants.ts']);
  });
  it('o escopo do worklog só EXCLUI workflow fora de todo cálculo: uma menção a ref_time_workflow, num NOT EXISTS, sem time, nome nem agrupamento', () => {
    const fonte = readFileSync(join(RAIZ, 'modulos/businessmap/apontamento/gravacao.ts'), 'utf8');
    expect(fonte.match(/ref_time/g)).toHaveLength(1);
    expect(fonte).toMatch(/NOT EXISTS \(SELECT 1 FROM \$\{S\.bm\}\.ref_time_workflow w\s+WHERE w\.workflow_id = s\.workflow_id AND w\.vigente_ate IS NULL AND w\.motivo_fora = 'fora_de_todo_calculo'\)/);
    expect(fonte).not.toMatch(/(?<!logged_)time_id|GROUP BY|equipe/i);
  });
  it('os repositórios da API que leem a tabela de times só listam: sem GROUP BY, contagem, soma, média nem ranking', () => {
    for (const f of ['modulos/metricas/repositorio.ts', 'modulos/referencia/repositorio.ts']) {
      const fonte = readFileSync(join(RAIZ, f), 'utf8');
      expect(fonte).not.toMatch(/GROUP BY|count\(|avg\(|sum\(|RANK/i);
    }
  });
  it('o projetor não agrupa, conta nem compara por time: só resolve o nome do time do workflow no dia do evento', () => {
    const fonte = readFileSync(join(RAIZ, 'modulos/businessmap/projetor.ts'), 'utf8');
    expect(fonte).not.toMatch(/GROUP BY|count\(|avg\(|sum\(|RANK|ORDER BY .*equipe/i);
  });
  it('o normalizador (A2 da segurança da F4) também não agrupa, conta nem ordena por time ou equipe: só resolve o nome vigente no dia', () => {
    const fonte = readFileSync(join(RAIZ, 'modulos/businessmap/normalizador.ts'), 'utf8');
    expect(fonte).not.toMatch(/GROUP BY|count\(|avg\(|sum\(|RANK|ORDER BY .*equipe/i);
    expect(fonte).not.toMatch(/\.sort\([^)]*(time|equipe)|ordenarNeutro\([^)]*(time|equipe)|\.reduce\([^)]*(time|equipe)/i);
    expect(fonte).not.toMatch(/Map<[^>]*equipe|\[equipe\]/);
  });
  it('nenhuma view de migração seleciona as tabelas de times', () => {
    const migracoes = new URL('../migrations', import.meta.url).pathname;
    const views = readdirSync(migracoes).filter((n) => n.endsWith('.ts')).map((n) => readFileSync(join(migracoes, n), 'utf8'))
      .flatMap((t) => t.split('CREATE VIEW').slice(1).map((v) => v.split('`')[0]!));
    expect(views.length).toBeGreaterThan(0);
    for (const v of views) expect(v).not.toMatch(/ref_time/);
  });
  it('097 K-337: o apontamento usa o setor (quadro do card) so como recorte: sem GROUP BY, contagem, soma nem ordem por quadro ou setor, e sem bloco agregado por setor no contrato', () => {
    for (const f of ['modulos/apontamento/repositorio.ts', 'modulos/apontamento/servico.ts']) {
      const fonte = readFileSync(join(RAIZ, f), 'utf8');
      expect(fonte, f).not.toMatch(/GROUP BY[^`]*(setor|quadro)|count\([^)]*(setor|quadro)|sum\([^)]*(setor|quadro)|avg\([^)]*(setor|quadro)|ORDER BY[^\n`]*(setor|quadro)|\.sort\([^)]*setor|\.reduce\([^)]*setor/i);
    }
    const contrato = readFileSync(new URL('../../packages/contratos/src/apontamento.ts', import.meta.url).pathname, 'utf8');
    expect(contrato).not.toMatch(/porSetor|matrizSetor|quadroId|quadro_id/);
    expect(consultaApontamentoSchema.safeParse({ setor: 'setor-alfa' }).success).toBe(true);
    expect(consultaApontamentoSchema.safeParse({ setor: 'setor-alfa,sem-setor' }).success).toBe(true);
    expect(consultaApontamentoSchema.safeParse({ setor: 'Setor Alfa' }).success).toBe(false); // não é slug
    expect(consultaApontamentoSchema.safeParse({ porSetor: 'x' }).success).toBe(false); // consulta estrita: sem chave de agrupamento
    expect(consultaApontamentoSchema.safeParse({ setor: Array.from({ length: 51 }, (_, i) => `s${String(i)}`).join(',') }).success).toBe(false); // teto de 50
  });
  it('097 L2: o apontamento usa dim_card.equipe so como recorte: sem GROUP BY, contagem, soma nem ordem por time, e sem bloco agregado por equipe no contrato', () => {
    for (const f of ['modulos/apontamento/repositorio.ts', 'modulos/apontamento/servico.ts']) {
      const fonte = readFileSync(join(RAIZ, f), 'utf8');
      expect(fonte, f).not.toMatch(/GROUP BY[^`]*equipe|count\([^)]*equipe|sum\([^)]*equipe|avg\([^)]*equipe|ORDER BY[^\n`]*equipe|\.sort\([^)]*equipe|\.reduce\([^)]*equipe/i);
      expect(fonte, f).not.toMatch(/ref_time/);
    }
    const contrato = readFileSync(new URL('../../packages/contratos/src/apontamento.ts', import.meta.url).pathname, 'utf8');
    expect(contrato).not.toMatch(/porEquipe|porTime|matrizEquipe/);
    // A3 (review do L2): o recorte por time é provado pelo schema, não pela contagem de texto do contrato.
    expect(consultaApontamentoSchema.safeParse({ equipe: 'time-alfa' }).success).toBe(true);
    expect(consultaApontamentoSchema.safeParse({ equipe: 'time-alfa,sem-time' }).success).toBe(true);
    expect(consultaApontamentoSchema.safeParse({ equipe: 'Time Alfa' }).success).toBe(false); // não é slug
    expect(consultaApontamentoSchema.safeParse({ porEquipe: 'x' }).success).toBe(false); // consulta estrita: sem chave de agrupamento
    expect(consultaApontamentoSchema.safeParse({ equipe: Array.from({ length: 51 }, (_, i) => `t${String(i)}`).join(',') }).success).toBe(false); // teto de 50
  });
  it('097 L10b: o setor é só recorte do fluxo: nenhuma biblioteca, consulta ou contrato agrupa, conta, ordena ou compara por setor', () => {
    const lib = new URL('../../packages/metricas/src/businessmap', import.meta.url).pathname;
    const fontes = readdirSync(lib).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    const usam = fontes.filter((n) => /slugSetor|setorDoQuadro|setoresDe/.test(readFileSync(join(lib, n), 'utf8')));
    // O índice calcula o slug; a seleção e os três caminhos que filtram direto (T11, T14, a chave da varredura) só leem para filtrar.
    expect(usam).toEqual(['comum.ts', 'indice.ts', 't11.ts', 't14.ts', 'varredura.ts']);
    for (const n of usam) {
      const fonte = readFileSync(join(lib, n), 'utf8');
      expect(fonte, n).not.toMatch(/GROUP BY|porSetor|Map<[^>]*[sS]etor|\.sort\([^)]*[sS]etor|\.reduce\([^)]*[sS]etor|count\([^)]*setor/);
    }
    for (const f of ['modulos/metricas/schemas.ts', 'modulos/metricas/servico.ts', 'modulos/metricas/mapa.ts', 'modulos/metricas/repositorio.ts', 'modulos/referencia/repositorio.ts']) {
      expect(readFileSync(join(RAIZ, f), 'utf8'), f).not.toMatch(/GROUP BY[^`]*setor|count\([^)]*setor|sum\([^)]*setor|avg\([^)]*setor|ORDER BY[^\n`]*setor|\.sort\([^)]*setor|\.reduce\([^)]*setor/i);
    }
    for (const c of ['filtros.ts', 'metricas.ts']) {
      expect(readFileSync(new URL(`../../packages/contratos/src/${c}`, import.meta.url).pathname, 'utf8'), c).not.toMatch(/porSetor|rankingSetor|compararSetor|blocoSetor/i);
    }
  });
  it('K-664 B3a: o setor da Sustentação é só recorte: nada no Acelerato agrupa, conta, ordena ou compara por setor, e nada cita o setor do BusinessMap', () => {
    const lib = new URL('../../packages/metricas/src/acelerato', import.meta.url).pathname;
    const fontes = readdirSync(lib).filter((n) => n.endsWith('.ts') && !n.endsWith('.test.ts'));
    const usam = fontes.filter((n) => /setorId|setores_equipe|\.setor\b/.test(readFileSync(join(lib, n), 'utf8')));
    expect(usam).toEqual(['comum.ts', 'indice.ts', 'modelo.ts', 'tendencia.ts']);
    for (const n of fontes) {
      const fonte = readFileSync(join(lib, n), 'utf8');
      expect(fonte, n).not.toMatch(/GROUP BY|porSetor|Map<[^>]*[sS]etor|\.sort\([^)]*[sS]etor|\.reduce\([^)]*[sS]etor|count\([^)]*setor|slugSetor|setorDoQuadro|dspd_bm/);
    }
  });
});
