import { describe, expect, it, vi } from 'vitest';
import { CAMPOS_EXTRAS, CAMPOS_PADRAO_AGENTE, CAMPOS_SANITIZADOS, filtroErro, filtroSpan, iniciarApm, limparAmbiente, opcoesFixas, type AgenteApm } from '../src/plataforma/apm.js';

function agenteFalso() {
  return { start: vi.fn(), addErrorFilter: vi.fn(), addSpanFilter: vi.fn() } satisfies AgenteApm;
}

describe('iniciarApm', () => {
  it('sem ELASTIC_APM_SERVER_URL o pacote não é carregado', async () => {
    const carregar = vi.fn();
    expect(await iniciarApm({}, carregar)).toBe(false);
    expect(await iniciarApm({ ELASTIC_APM_SERVER_URL: '' }, carregar)).toBe(false);
    expect(carregar).not.toHaveBeenCalled();
  });

  it('com URL liga o agente com as opções fixas e registra os filtros', async () => {
    const agente = agenteFalso();
    const registrar = vi.fn();
    const env = { ELASTIC_APM_SERVER_URL: 'https://apm.exemplo', ELASTIC_APM_SERVICE_NAME: 'dspd-api' };
    expect(await iniciarApm(env, async () => ({ default: agente }), registrar)).toBe(true);
    expect(registrar).toHaveBeenCalledOnce();
    expect(agente.start).toHaveBeenCalledWith(opcoesFixas());
    expect(agente.addErrorFilter).toHaveBeenCalledWith(filtroErro);
    expect(agente.addSpanFilter).toHaveBeenCalledWith(filtroSpan);
  });

  it('sem URL o loader não é registrado', async () => {
    const registrar = vi.fn();
    await iniciarApm({}, vi.fn(), registrar);
    expect(registrar).not.toHaveBeenCalled();
  });

  it('com URL e sem nome do serviço falha antes de registrar o loader ou carregar o pacote', async () => {
    const registrar = vi.fn();
    const carregar = vi.fn();
    await expect(iniciarApm({ ELASTIC_APM_SERVER_URL: 'https://apm.exemplo' }, carregar, registrar)).rejects.toThrow(/ELASTIC_APM_SERVICE_NAME/);
    await expect(iniciarApm({ ELASTIC_APM_SERVER_URL: 'https://apm.exemplo', ELASTIC_APM_SERVICE_NAME: '' }, carregar, registrar)).rejects.toThrow();
    expect(registrar).not.toHaveBeenCalled();
    expect(carregar).not.toHaveBeenCalled();
  });

  it('com ELASTIC_APM_CAPTURE_BODY=all no ambiente a configuração efetiva continua off', async () => {
    const agente = agenteFalso();
    const env = {
      ELASTIC_APM_SERVER_URL: 'https://apm.exemplo',
      ELASTIC_APM_SERVICE_NAME: 'dspd-api',
      ELASTIC_APM_CAPTURE_BODY: 'all',
      ELASTIC_APM_ACTIVE: 'false',
      ELASTIC_APM_VERIFY_SERVER_CERT: 'false',
    };
    await iniciarApm(env, async () => ({ default: agente }));
    expect(agente.start.mock.calls[0]?.[0]).toMatchObject({ captureBody: 'off', verifyServerCert: true, active: true });
    expect(env).toEqual({ ELASTIC_APM_SERVER_URL: 'https://apm.exemplo', ELASTIC_APM_SERVICE_NAME: 'dspd-api' });
  });
});

describe('opcoesFixas', () => {
  it('fixa captura, configuração central, nuvem, log e certificado', () => {
    const o = opcoesFixas();
    expect(o).toMatchObject({
      active: true,
      captureBody: 'off',
      captureHeaders: false,
      centralConfig: false,
      cloudProvider: 'none',
      logLevel: 'warn',
      verifyServerCert: true,
    });
    for (const campo of ['*secret*', '*senha*', '*apikey*', '*email*', '*cookie*', 'x-webhook-secret']) expect(o.sanitizeFieldNames).toContain(campo);
    for (const campo of ['*principal*', 'set-cookie', 'connect.sid', '*key', '*auth*']) expect(o.sanitizeFieldNames).toContain(campo);
    expect(o.sanitizeFieldNames).toEqual([...CAMPOS_PADRAO_AGENTE, ...CAMPOS_EXTRAS]);
    expect(o.sanitizeFieldNames).toEqual(CAMPOS_SANITIZADOS);
    expect(o.sanitizeFieldNames).not.toBe(CAMPOS_SANITIZADOS);
  });
});

describe('limparAmbiente', () => {
  it('mantém só URL, token, chave, serviço, ambiente e CA; apaga o resto de ELASTIC_APM_*', () => {
    const env: Record<string, string> = {
      ELASTIC_APM_SERVER_URL: 'u',
      ELASTIC_APM_SECRET_TOKEN: 't',
      ELASTIC_APM_API_KEY: 'k',
      ELASTIC_APM_SERVICE_NAME: 's',
      ELASTIC_APM_ENVIRONMENT: 'e',
      ELASTIC_APM_SERVER_CA_CERT_FILE: 'c',
      ELASTIC_APM_CAPTURE_HEADERS: 'true',
      ELASTIC_APM_CENTRAL_CONFIG: 'true',
      ELASTIC_APM_SANITIZE_FIELD_NAMES: 'x',
      ELASTIC_APM_CONFIG_FILE: 'f',
      OUTRA: 'fica',
    };
    limparAmbiente(env);
    expect(Object.keys(env).sort()).toEqual(
      ['ELASTIC_APM_API_KEY', 'ELASTIC_APM_ENVIRONMENT', 'ELASTIC_APM_SECRET_TOKEN', 'ELASTIC_APM_SERVER_CA_CERT_FILE', 'ELASTIC_APM_SERVER_URL', 'ELASTIC_APM_SERVICE_NAME', 'OUTRA'].sort(),
    );
  });
});

describe('filtroErro', () => {
  it('apaga attributes, param_message e custom; mantém mensagem, tipo, código e pilha', () => {
    const p = filtroErro({
      exception: { message: 'm', type: 'DatabaseError', code: '23505', stacktrace: [], attributes: { detail: 'Key (email)=(a@b.c) already exists.' } },
      log: { message: 'm', param_message: 'x' },
      context: { custom: { linha: 1 }, tags: { a: 'b' } },
    });
    expect(p).toEqual({
      exception: { message: 'm', type: 'DatabaseError', code: '23505', stacktrace: [] },
      log: { message: 'm' },
      context: { tags: { a: 'b' } },
    });
  });

  it('aceita payload sem exception, log nem context', () => {
    expect(filtroErro({ id: '1' })).toEqual({ id: '1' });
  });
});

describe('filtroSpan', () => {
  it('SQL com literal entre aspas simples sai sem o texto; fica o resumo', () => {
    const p = filtroSpan({ name: 'SELECT cartao', context: { db: { type: 'sql', statement: "SELECT * FROM t WHERE nome = 'Maria'" } } });
    expect(p.context?.db?.statement).toBe('SELECT cartao');
  });

  it('sem nome do span, o texto vira vazio', () => {
    expect(filtroSpan({ context: { db: { statement: "SELECT 'x'" } } }).context?.db?.statement).toBe('');
  });

  it('SQL parametrizado, span sem db e span sem statement passam intactos', () => {
    const a = { name: 'n', context: { db: { statement: 'SELECT "id" FROM t WHERE a = $1' } } };
    expect(filtroSpan(structuredClone(a))).toEqual(a);
    expect(filtroSpan({ name: 'http' })).toEqual({ name: 'http' });
    expect(filtroSpan({ context: { db: { type: 'sql' } } })).toEqual({ context: { db: { type: 'sql' } } });
  });
});
