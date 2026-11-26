import { describe, expect, it } from 'vitest';
import { ErroConfiguracao } from '../src/plataforma/categoria-erro.js';
import { carregarConfigColetaAcelerato, modoDeReconhecimento } from '../src/modulos/acelerato/index.js';
import { carregarAmbienteColeta } from '../src/modulos/acelerato/config.js';

describe('K-593 T1: DSPD_AMBIENTE', () => {
  it.each([[undefined], [''], ['producao']])('%j vale producao (padrão seguro)', (v) => {
    expect(carregarAmbienteColeta({ DSPD_AMBIENTE: v })).toBe('producao');
  });
  it('ausente (sem a chave) vale producao', () => {
    expect(carregarAmbienteColeta({})).toBe('producao');
  });
  it('homologacao vale homologacao', () => {
    expect(carregarAmbienteColeta({ DSPD_AMBIENTE: 'homologacao' })).toBe('homologacao');
  });
  it.each(['homolog', 'HOMOLOGACAO', ' homologacao', 'prod', 'Producao'])('%j recusa a partida citando só o nome, sem o valor', (v) => {
    let erro: unknown;
    try { carregarAmbienteColeta({ DSPD_AMBIENTE: v }); } catch (e) { erro = e; }
    expect(erro).toBeInstanceOf(ErroConfiguracao);
    const e = erro as ErroConfiguracao;
    expect(e.nomes).toEqual(['DSPD_AMBIENTE']);
    expect(`${e.message}${JSON.stringify(e)}`).toContain('DSPD_AMBIENTE');
    expect(e.message).not.toContain(v);
  });
  it('a configuração da coleta cita DSPD_AMBIENTE junto das demais variáveis inválidas', () => {
    const env = { DSPD_AMBIENTE: 'hml', PG_COLETOR_URL: '' } as NodeJS.ProcessEnv;
    let erro: unknown;
    try { carregarConfigColetaAcelerato(env); } catch (e) { erro = e; }
    expect(erro).toBeInstanceOf(ErroConfiguracao);
    expect((erro as ErroConfiguracao).nomes).toContain('DSPD_AMBIENTE');
  });
});

describe('K-593 T2: modoDeReconhecimento', () => {
  it.each([
    [true, 'producao', 'pessoa'],
    [true, 'homologacao', 'pessoa'],
    [false, 'homologacao', 'automatico-homologacao'],
    [false, 'producao', 'nenhum'],
  ] as const)('porPessoa=%s, ambiente=%s -> %s', (porPessoa, ambiente, esperado) => {
    expect(modoDeReconhecimento(porPessoa, ambiente)).toBe(esperado);
  });
});

describe('K-593 L5: mensagem da trava diz em que ambiente ela vale', () => {
  it('parametros-mudaram cita produção, a homologação automática e a ficha', async () => {
    const { ErroColeta } = await import('../src/modulos/acelerato/erros.js');
    const m = new ErroColeta('parametros-mudaram', { coluna: 'x' }).message;
    expect(m).toContain('--reconhecer-mudanca');
    expect(m).toContain('só vale em produção');
    expect(m).toContain('113-k593-ambiente.md');
    expect(m).toContain('em homologação o reconhecimento é automático');
    expect(m).not.toContain('DSPD_AMBIENTE'); // T9: só config.ts do Acelerato cita a variável
  });
});
