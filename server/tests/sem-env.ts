import { fileURLToPath, pathToFileURL } from 'node:url'

// K-534: os *.pg.test.ts nunca leem o .env. As entradas (src/entradas) chamam process.loadEnvFile do .env da raiz; o teste que sobe uma delas
// (ou o agregador que sobe os passos) carrega antes o stub, que torna a chamada um no-op. `varredura-env.test.ts` cobra o uso.
export const SEM_ENV = fileURLToPath(new URL('./fixtures/sem-env.mjs', import.meta.url))

/** Argumentos do node para o filho direto: `spawn(process.execPath, [...importSemEnv, '--import', 'tsx', entrada])`. */
export const importSemEnv: string[] = ['--import', SEM_ENV]

/** Valor de NODE_OPTIONS para o filho que sobe netos (o agregador repassa o ambiente): o stub vale em toda a árvore. URL de arquivo entre aspas: aguenta espaço no caminho. */
export const nodeOptionsSemEnv: string = `--import=${JSON.stringify(pathToFileURL(SEM_ENV).href)}`
