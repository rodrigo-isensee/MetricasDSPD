import { describe, expect, it } from 'vitest';
import { LIMIARES_ACHADO_PADRAO } from '@metricas-dspd/metricas/businessmap';
import { montarEsquemas } from '../src/plataforma/db/esquemas.js';
import { CRITERIOS_APONTAMENTO, METRICA_ACHADOS_APONTAMENTO, METRICA_DICIONARIO_APONTAMENTO, METRICA_PROJETO_APONTAMENTO, registrarCriteriosApontamento } from '../src/modulos/referencia/criterios-apontamento.js';
import { METRICA_AMOSTRA_PEQUENA_APONTAMENTO } from '../src/modulos/referencia/criterios-amostra-pequena.js';
import { lerCriterios, lerRotulosSubgrupo } from '../src/modulos/apontamento/repositorio.js';
import { METRICA_SETOR_PESSOA } from '../src/modulos/businessmap/pessoa-setor/carga.js';
import { LIMITE_ATIPICO_SEGUNDOS } from '../src/modulos/apontamento/servico.js';
import { criarDublePg } from './duble-pg.js';

const S = montarEsquemas('');
const AGORA = new Date('2026-11-02T12:00:00Z');

describe('E2.21: limiares provisórios dos achados da aba Apontamento em ref_versao_criterio (T2.6)', () => {
  it('uma versão de critério do domínio businessmap, com a data de vigência e a métrica dos achados', async () => {
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [] : q.texto.includes('RETURNING versao_id') ? [{ versao_id: '7' }] : []));
    expect(await registrarCriteriosApontamento(d.pool, S, '2026-11-02', AGORA)).toEqual(['059:limiares-achados', '067:limite-dia-atipico', '089:sem-vinculo-so-sem-comentario', '097:concentracao-sem-linha-sem-projeto', '113:projeto-tipo-projeto-quadro-gerente']);
    const versoes = d.chamadas.filter((c) => c.texto.includes('INSERT INTO dspd_core.ref_versao_criterio ('));
    expect(versoes).toHaveLength(5);
    expect(versoes[0]!.texto).toContain("'businessmap'");
    expect(versoes[0]!.valores[0]).toBe('2026-11-02');
    expect(versoes[0]!.valores[3]).toBe('059:limiares-achados');
    expect(versoes[1]!.valores[0]).toBe('2026-11-02');
    expect(versoes[1]!.valores[3]).toBe('067:limite-dia-atipico');
    expect(versoes[2]!.valores[0]).toBe('2026-11-02'); // a data é a informada (Q3: a da primeira varredura completa), nunca fixa no código
    expect(versoes[2]!.valores[3]).toBe('089:sem-vinculo-so-sem-comentario');
    expect(versoes[3]!.valores[3]).toBe('097:concentracao-sem-linha-sem-projeto');
    expect(versoes[4]!.valores[3]).toBe('113:projeto-tipo-projeto-quadro-gerente'); // K-668: a vigência é a informada na implantação
    expect(d.chamadas.filter((c) => c.texto.includes('ref_versao_criterio_metrica')).map((c) => c.valores)).toEqual([
      ['7', METRICA_ACHADOS_APONTAMENTO], ['7', METRICA_ACHADOS_APONTAMENTO], ['7', METRICA_ACHADOS_APONTAMENTO], ['7', METRICA_DICIONARIO_APONTAMENTO], ['7', METRICA_ACHADOS_APONTAMENTO], ['7', METRICA_ACHADOS_APONTAMENTO], ['7', METRICA_PROJETO_APONTAMENTO],
    ]);
  });
  it('pedido 089: o critério do sem-vinculo diz o que mudou, cabe nas colunas e nunca edita as linhas já registradas (só INSERT)', async () => {
    const c = CRITERIOS_APONTAMENTO.find((x) => x.referencia === '089:sem-vinculo-so-sem-comentario')!;
    expect(c.descricao).toContain('Execução técnica deixa de contar em sem-vínculo');
    expect(c.descricao).toContain('Sem comentário');
    expect(c.descricao.length).toBeLessThanOrEqual(300);
    expect(c.motivo.length).toBeLessThanOrEqual(500);
    expect(c.metricas).toContain(METRICA_DICIONARIO_APONTAMENTO);
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [] : q.texto.includes('RETURNING versao_id') ? [{ versao_id: '9' }] : []));
    await registrarCriteriosApontamento(d.pool, S, '2026-11-16', AGORA);
    expect(d.chamadas.some((x) => /\b(UPDATE|DELETE)\b/.test(x.texto))).toBe(false);
  });
  it('pedido 089 (A): o id do critério lido leva o prefixo da família (dicionario-, calendario-, achados-), que o front usa para a marca', async () => {
    const d = criarDublePg(() => [
      { versao_id: '5', vigente_desde: '2026-11-01', descricao: 'a', familia: 'dicionario' },
      { versao_id: '6', vigente_desde: '2026-11-02', descricao: 'b', familia: 'calendario' },
      { versao_id: '7', vigente_desde: '2026-11-03', descricao: 'c', familia: 'achados' },
      { versao_id: '8', vigente_desde: '2026-11-23', descricao: 'd', familia: 'amostra-pequena' },
    ]);
    expect((await lerCriterios(d.pool, S)).map((x) => x.id)).toEqual(['dicionario-5', 'calendario-6', 'achados-7', 'amostra-pequena-8']);
    const sql = d.chamadas[0]!.texto;
    expect(sql).toContain(METRICA_DICIONARIO_APONTAMENTO);
    expect(sql).toContain(METRICA_AMOSTRA_PEQUENA_APONTAMENTO); // L4b (T2.6): a marca da amostra pequena entra na lista da aba
    expect(sql).not.toMatch(/v\.referencia/); // `referencia` não está no GRANT do papel da aba
  });
  it('K-600 (CA-16): a versão da carga do setor da pessoa entra na lista com o id setor-<versao_id>, selecionada pela métrica apontamento-setor-pessoa', async () => {
    const d = criarDublePg(() => [
      { versao_id: '5', vigente_desde: '2026-11-01', descricao: 'a', familia: 'dicionario' },
      { versao_id: '8', vigente_desde: '2026-11-23', descricao: 'Setor da pessoa', familia: 'setor' },
    ]);
    expect((await lerCriterios(d.pool, S)).map((x) => x.id)).toEqual(['dicionario-5', 'setor-8']);
    const sql = d.chamadas[0]!.texto;
    expect(METRICA_SETOR_PESSOA).toBe('apontamento-setor-pessoa'); // K-760: uma constante só, a da carga do L4b; o repositório a interpola no SQL
    expect(sql).toContain(`p.metrica_id = '${METRICA_SETOR_PESSOA}'`);
    expect(sql).toContain("p.metrica_id = 'apontamento-setor-pessoa') THEN 'setor'");
    expect(sql).toContain("IN ('apontamento-achados', 'apontamento-setor-pessoa', 'apontamento-amostra-pequena', 'apontamento-projeto')"); // também no WHERE: sem isto a versão não é listada
  });
  it('K-759: a precedência da família no SQL é setor > dicionário > calendário > amostra pequena > projeto > achados (sem banco; fixa os mutantes M1 e M2 da E18.444)', async () => {
    const d = criarDublePg(() => []);
    await lerCriterios(d.pool, S);
    const caso = d.chamadas[0]!.texto.slice(d.chamadas[0]!.texto.indexOf('CASE'), d.chamadas[0]!.texto.indexOf('END AS familia'));
    const ordem = [...caso.matchAll(/THEN '([a-z-]+)'|ELSE '([a-z-]+)'/g)].map((m) => m[1] ?? m[2]);
    expect(ordem).toEqual(['setor', 'dicionario', 'calendario', 'amostra-pequena', 'projeto', 'achados']);
    // cada ramo testa a sua própria fonte: um ramo trocado de lugar ou de condição muda o par (fonte, família)
    const ramos = caso.split('WHEN').slice(1);
    expect(ramos[0]).toContain('apontamento-setor-pessoa');
    expect(ramos[1]).toContain('ref_apontamento_subgrupo');
    expect(ramos[2]).toContain('ref_feriado');
    expect(ramos[3]).toContain('apontamento-amostra-pequena');
    expect(ramos[4]).toContain('apontamento-projeto');
  });
  it('K-668 (B2b): a versão do 113 (achados + projeto) sai como projeto-<versao_id>; o ramo projeto vem antes do ELSE e a métrica entra no WHERE', async () => {
    const d = criarDublePg(() => [
      { versao_id: '12', vigente_desde: '2026-11-26', descricao: 'Projeto', familia: 'projeto' },
      { versao_id: '3', vigente_desde: '2026-11-01', descricao: 'Limiares', familia: 'achados' },
    ]);
    expect((await lerCriterios(d.pool, S)).map((x) => x.id)).toEqual(['projeto-12', 'achados-3']);
    const sql = d.chamadas[0]!.texto;
    expect(METRICA_PROJETO_APONTAMENTO).toBe('apontamento-projeto');
    expect(sql.indexOf("THEN 'projeto'")).toBeGreaterThan(-1);
    expect(sql.indexOf("THEN 'projeto'")).toBeLessThan(sql.indexOf("ELSE 'achados'"));
    expect(sql).toContain(`j.metrica_id = '${METRICA_PROJETO_APONTAMENTO}'`);
    expect(sql.slice(sql.indexOf('WHERE v.dominio'))).toContain(`'${METRICA_PROJETO_APONTAMENTO}'`);
  });
  it('pedido 089 (B): o rótulo do subgrupo vem da linha mais recente do código, sem ler `vigente_ate` (fora do GRANT da aba)', async () => {
    const d = criarDublePg(() => [{ codigo: 'nao-classificado', rotulo: 'Sem comentário' }]);
    expect((await lerRotulosSubgrupo(d.pool, S)).get('nao-classificado')).toBe('Sem comentário');
    const sql = d.chamadas[0]!.texto;
    expect(sql).toContain('DISTINCT ON (codigo)');
    expect(sql).toContain('incluido_por_versao_id DESC');
    expect(sql).not.toContain('vigente_ate');
  });
  it('pedido 067: a versão do limite do dia atípico diz 10 h e antes 16 h, e vale a partir da data informada (2026-11-04)', async () => {
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [] : q.texto.includes('RETURNING versao_id') ? [{ versao_id: '8' }] : []));
    await registrarCriteriosApontamento(d.pool, S, '2026-11-04', AGORA);
    const c = CRITERIOS_APONTAMENTO.find((x) => x.referencia === '067:limite-dia-atipico')!;
    expect(c.descricao).toContain('10 h');
    expect(c.descricao).toContain('16 h');
    expect(c.descricao.length).toBeLessThanOrEqual(300);
    expect(c.motivo.length).toBeLessThanOrEqual(500);
    expect(LIMITE_ATIPICO_SEGUNDOS).toBe(10 * 3600);
    expect(d.chamadas.filter((x) => x.texto.includes('INSERT INTO dspd_core.ref_versao_criterio ('))[1]!.valores[0]).toBe('2026-11-04');
  });
  it('idempotente: o que já existe pela referência não é gravado de novo', async () => {
    const d = criarDublePg((q) => (q.texto.startsWith('SELECT 1') ? [{ x: 1 }] : []));
    expect(await registrarCriteriosApontamento(d.pool, S, '2026-11-02', AGORA)).toEqual([]);
    expect(d.chamadas.some((c) => c.texto.includes('INSERT'))).toBe(false);
  });
  it('a descrição traz os cinco limiares vigentes da biblioteca (20, 20, 50, 1, 10) e cabe nas colunas (300 e 500)', () => {
    expect(LIMIARES_ACHADO_PADRAO).toEqual({ naoClassificadoPct: 20, semComentarioPct: 20, concentracaoPct: 50, diasAtipicos: 1, variacaoUtilizacaoPp: 10 });
    const c = CRITERIOS_APONTAMENTO[0]!; // só o critério 059 traz os cinco limiares
    for (const n of Object.values(LIMIARES_ACHADO_PADRAO)) expect(c.descricao).toContain(String(n));
    expect(c.descricao.length).toBeLessThanOrEqual(300);
    expect(c.motivo.length).toBeLessThanOrEqual(500);
    expect(new Set(CRITERIOS_APONTAMENTO.map((x) => x.referencia)).size).toBe(CRITERIOS_APONTAMENTO.length);
  });
});
