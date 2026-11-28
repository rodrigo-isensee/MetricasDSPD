import { pino } from 'pino';
import { carregarConfigColetaAcelerato, coletarAcelerato, ErroColeta, prepararTlsDaConfig, projetarAcelerato } from '../modulos/acelerato/index.js';
import { CRITERIOS_ACELERATO } from '../modulos/referencia/index.js';
import { categoriaDoErro, ErroConfiguracao } from '../plataforma/categoria-erro.js';
import { criarPool } from '../plataforma/db/pool.js';
import { montarEsquemas } from '../plataforma/db/esquemas.js';
import { comTravaDaFonte } from '../plataforma/db/trava.js';
import { CODIGO, instalarSinais } from '../plataforma/job.js';
import { opcoesLog } from '../plataforma/log.js';

// Entrada do `pnpm coleta ac [--releitura] [--reconhecer-mudanca]`: coleta manual do Acelerato (plano 056 §4.4), só na máquina
// do dono. Lê o ambiente (credencial `dspd_coletor` do PostgreSQL e as variáveis ACELERATO_MYSQL_*), imprime o resultado
// em JSON (só contagens e códigos) no stdout. Nunca imprime configuração, senha, host nem o texto de erro do driver.
const [fonte, ...opcoes] = process.argv.slice(2);
const conhecidas = ['--releitura', '--reconhecer-mudanca'];
if (fonte !== 'ac' || opcoes.some((o) => !conhecidas.includes(o))) {
  process.stderr.write('uso: pnpm coleta ac [--releitura] [--reconhecer-mudanca]\n');
  process.exit(CODIGO.USO);
}
const releitura = opcoes.includes('--releitura');
let pool: ReturnType<typeof criarPool> | undefined;
try {
  const { worker, config, ambiente } = carregarConfigColetaAcelerato();
  const S = montarEsquemas(worker.DSPD_SCHEMA_PREFIXO);
  const tls = prepararTlsDaConfig(config.tlsSha256, config);
  const log = pino(opcoesLog(worker.LOG_LEVEL));
  pool = criarPool(worker.PG_COLETOR_URL, { statementTimeoutMs: 60_000, log: (msg, ctx) => log.warn(ctx, msg) });
  const p = pool;
  instalarSinais('coleta-ac', () => p.end());
  const r = await coletarAcelerato({
    pool, config, tls, S, agora: () => new Date(), log, reconhecerMudanca: opcoes.includes('--reconhecer-mudanca'), ambiente,
    // E10, Lote 3: as entradas de critério que trazem os hashes do código (a coleta só reconhece mudança de SQL, colunas ou campos com a versão gravada).
    criteriosDoCodigo: CRITERIOS_ACELERATO.flatMap((c) => (c.codigo === undefined ? [] : [{ referencia: c.referencia, codigo: c.codigo }])),
  }, releitura ? 'releitura' : 'incremental');
  // F2: projeta o staging na dimensão e nos intervalos por etapa (independente e repetível; só roda depois de uma coleta concluída).
  // F4: a projeção toma a trava da fonte numa chamada própria, depois que o coletor soltou a dele (aninhar faria a coleta sair 3 sempre).
  // Com uma reprojeção em curso a trava não vem: a projeção fica para a próxima coleta e o job sai 3.
  const travada = r.estado === 'ok' ? await comTravaDaFonte(pool, 'acelerato', () => projetarAcelerato(p, S, () => new Date(), ambiente)) : null;
  const projecao = travada?.executou ? travada.valor : null;
  process.stdout.write(`${JSON.stringify({ coleta: r, projecao }, null, 2)}\n`);
  if (r.estado === 'ok' && r.foraOrganizacoes !== null && r.foraOrganizacoes > 0) {
    process.stderr.write(`ATENÇÃO: ${r.foraOrganizacoes} chamado(s) com categoria de incidente das equipes do recorte ficam em outras organizações e fora do recorte; o painel da Sustentação avisa esse número (decisões 8a e 25b). Número diferente do anterior volta ao dono; a publicação não é bloqueada.\n`);
  }
  process.exitCode = r.estado === 'ok' && travada?.executou ? CODIGO.OK : CODIGO.PARCIAL;
} catch (e) {
  // Configuração ausente ou inválida: só os NOMES das variáveis (K-304), nunca o valor.
  const detalhe = e instanceof ErroConfiguracao ? categoriaDoErro(e) : JSON.stringify(e instanceof ErroColeta ? e.paraLog() : { codigo: 'erro-interno' });
  process.stderr.write(`coleta ac falhou: ${detalhe}\n`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
