/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// ADR 0030 (D6, G1): no build, a fonte vira constante ('api' sem VITE_FONTE), e o ramo do mock em `app/App.tsx` sai do bundle.
// Em dev e nos testes (`serve`) a variável segue lida em tempo de execução (`vi.stubEnv`).
export default defineConfig(({ command }) => ({
  ...(command === 'build'
    ? { define: { 'import.meta.env.VITE_FONTE': JSON.stringify(process.env.VITE_FONTE ?? 'api') } }
    : {}),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Dev com VITE_FONTE=api: /api na mesma origem, sem CORS (a API não envia Access-Control-Allow-Origin).
  // `vite preview` herda este proxy; VITE_API_PROXY aponta o E2E em modo api para a API local de teste (FA-5).
  server: { proxy: { '/api': process.env.VITE_API_PROXY ?? 'http://127.0.0.1:3000' } },
  // ADR 0021: o Worker do mock sai como arquivo próprio da mesma origem (CSP `default-src 'self'`), em módulo.
  worker: { format: 'es' },
  build: {
    chunkSizeWarningLimit: 600,
    // F8 (ADR 0003): gráficos (Recharts + components/charts) em chunk próprio, carregado só pelas rotas com gráfico.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Leitor de texto da busca (react-dom/server): chunk próprio, só sob demanda; fora do grupo `react` do index.html.
            {
              name: 'react-dom-server',
              priority: 25,
              test: /node_modules[\\/]react-dom[\\/](server|cjs[\\/]react-dom-server)/,
            },
            {
              name: 'react',
              test: /node_modules[\\/](react|scheduler|clsx)[\\/]|node_modules[\\/]react-dom[\\/](?!server|cjs[\\/]react-dom-server)|vite[\\/]preload-helper/,
              priority: 30,
            },
            // F11 (ADR 0003): jsPDF em chunk próprio, só sob demanda (sem svg2pdf, que estourou o orçamento).
            // O helper de preload fica no chunk inicial: sem isso o rolldown o coloca aqui e o jsPDF vira dependência estática.
            {
              name: 'exportar-pdf',
              priority: 15,
              test: /node_modules[\\/](jspdf|fflate|fast-png|iobuffer|svg-pathdata)[\\/]/,
            },
            // Catálogo de métricas (texto da interface, não é mock nem biblioteca): chunk com nome próprio, para o gate de
            // tamanho (F9) não o somar ao mock só porque o arquivo se chama "catalogo-metricas" (a classificação é por nome).
            {
              name: 'catalogo-textos',
              priority: 12,
              test: /src[\\/]content[\\/]catalogo-metricas\.ts$/,
            },
            // Controles de filtro (Radix Popover, chips): usados por várias rotas; com nome próprio não se somam ao
            // chunk `charts-*` (F8b), que o gate mede por nome.
            {
              name: 'filtros-controles',
              priority: 11,
              test: /src[\\/]features[\\/]filtros[\\/](ChipsFiltros|FiltroMulti|buscaPendente)\.tsx?$/,
            },
            {
              name: 'graficos',
              priority: 10,
              test: /node_modules[\\/](recharts|d3-[a-z-]+|victory-vendor)[\\/]/,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
    // IS-001: os testes que montam um painel inteiro (jsdom + Recharts, vários cartões) levam de 4 a 11 s
    // com a máquina folgada e com cobertura (medido: 20 de 830 passam de 5 s, o pior leva 11 s). Com o
    // `pronto` rodando os pacotes em paralelo e a estação compartilhada (load 6 a 14), o tempo vai a 2-4x
    // e os 15 s anteriores estouravam por espera de CPU, nunca por asserção. Com load 10 (medido numa rodada
    // do pronto) 45 s ainda estourou em 4 testes que passam em 10 s com a máquina folgada; 90 s dá ~8x de
    // folga ao pior caso medido. Regressão de desempenho de verdade é pega pelo orçamento do ADR 0003
    // (E2E perf), não por timeout de teste unitário.
    testTimeout: 90000,
    hookTimeout: 90000,
    // E7.541: espera das buscas assíncronas (findBy/waitFor), lida em `src/test/setup.ts`. Fica em 15 s também na estação, igual ao CI:
    // com a máquina saturada 5 s derrubava o portão do lote por carga, não por defeito (123, A2 do lote-0304 e A1 do lote-0613). O CI pode sobrescrever METRICAS_DSPD_ESPERA_ASYNC_MS,
    // porque no runner os arquivos do web levam de 100 a 110 s e 7 buscas passaram de 5 s (5,2 a 8,5 s) sem erro de valor.
    env: { METRICAS_DSPD_ESPERA_ASYNC_MS: process.env.METRICAS_DSPD_ESPERA_ASYNC_MS ?? '15000' },
    // K-054: render pesado (jsdom + Recharts) é CPU-bound; com todos os núcleos o tempo por teste
    // estourava sob carga. 4 workers mantêm o tempo total e baixam o pico por teste de ~15 s para ~4 s.
    maxWorkers: 4,
    coverage: {
      provider: 'v8',
      reporter: [['text', { skipFull: true }], 'text-summary', 'json-summary', 'html'],
      reportsDirectory: './coverage',
      thresholds: { lines: 100, functions: 100, branches: 100, statements: 100 },
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.d.ts',
        'src/test/semOpcionaisV2.ts', // auxiliar só de teste (muta o argumento), fora da cobertura de produção.
        // Exclusões permitidas por docs/qa/estrategia-de-cobertura.md (K-057):
        'src/main.tsx', // entrypoint trivial (createRoot + render), sem lógica.
        'src/features/painel/PlaceholderPainel.tsx', // sem uso: restou da fase A; remoção pendente de aprovação.
      ],
    },
  },
}))
