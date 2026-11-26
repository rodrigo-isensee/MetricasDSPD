import { defineConfig, devices } from '@playwright/test'

// E2E contra `vite preview` de ../web (ADR 0001). Nada de dados reais: o grupo @mock builda com VITE_FONTE=mock explícito (o padrão do web é a API, pedido 060).
// E2E_PORTA / E2E_PORTA_ALT: outra worktree pode ter um `vite preview` de outro build na 4173 (reuseExistingServer serviria o build errado).
const PORTA = Number(process.env.E2E_PORTA ?? 4173)
const PORTA_ALT = Number(process.env.E2E_PORTA_ALT ?? 4174) // build com outra semente (critério C80)
const CI = !!process.env.CI
// K-120: o Playwright reaproveita QUALQUER servidor que responda na URL, sem saber de que build ele é; a porta própria (E2E_PORTA) só mitiga
// se cada worktree lembrar de defini-la. Padrão: nunca reaproveitar (porta ocupada falha alto, em vez de servir o build errado);
// E2E_REUTILIZAR=1 liga o reaproveitamento (laço rápido local, com a certeza de que o preview ativo é deste build). Na CI é sempre desligado.
const REUTILIZAR = !CI && process.env.E2E_REUTILIZAR === '1'
// FA-5: com E2E_API_URL (API real local, `scripts/com-api-mock.sh`) a suíte roda só os projetos `*-api`, contra a SPA
// buildada com VITE_FONTE=api, servida pelo `vite preview` com /api encaminhado à API (mesma origem, sem CORS).
// Sem essa variável nada muda: os demais projetos são o grupo @mock (SPA com o mock embutido).
const API_URL = process.env.E2E_API_URL
const PORTA_API = 4175

// Fora da CI o paralelismo é limitado (a máquina local cai sem memória com o padrão de núcleos/2 e um Chromium por worker).
// E2E_WORKERS sobe o limite quando se quiser; na CI nada muda (o padrão do Playwright). `--workers` na linha de comando prevalece.
const WORKERS_LOCAL = Number(process.env.E2E_WORKERS ?? 2)

// O e2e testa a forma da produção: as marcas de critério ficam desligadas sem a variável
// VITE_MARCAS_CRITERIO=ligada, então todo build de teste (mock e API) a liga.
export default defineConfig({
  workers: CI ? undefined : WORKERS_LOCAL,
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORTA}`,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: API_URL
    ? [
        {
          // outDir próprio: não sobrescreve o build do mock
          command:
            `cd ../web && VITE_MARCAS_CRITERIO=ligada VITE_FONTE=api pnpm exec vite build --outDir dist-api --emptyOutDir && ` +
            `VITE_API_PROXY=${API_URL} pnpm exec vite preview --outDir dist-api --port ${PORTA_API} --strictPort`,
          url: `http://localhost:${PORTA_API}`,
          reuseExistingServer: false,
          timeout: 180_000,
        },
      ]
    : [
        {
          command: `cd ../web && VITE_MARCAS_CRITERIO=ligada VITE_FONTE=mock pnpm exec vite build && VITE_FONTE=mock pnpm exec vite preview --port ${PORTA} --strictPort`,
          url: `http://localhost:${PORTA}`,
          reuseExistingServer: REUTILIZAR,
          timeout: 180_000,
        },
        ...(process.env.E2E_SEM_ALT
          ? []
          : [
              {
                // semente alternativa: o diretório de saída é separado para não sobrescrever o build padrão
                command:
                  `cd ../web && VITE_MARCAS_CRITERIO=ligada VITE_FONTE=mock VITE_MOCK_SEMENTE=7 pnpm exec vite build --outDir dist-alt --emptyOutDir && ` +
                  `pnpm exec vite preview --outDir dist-alt --port ${PORTA_ALT} --strictPort`,
                url: `http://localhost:${PORTA_ALT}`,
                reuseExistingServer: REUTILIZAR,
                timeout: 180_000,
              },
            ]),
      ],
  projects: API_URL
    ? [
        {
          name: 'chromium-api',
          testDir: './tests-api',
          testIgnore: /grafias/, // `grafias` precisa da API com MOCK_FORNECEDOR_GRAFIAS=1 (projeto abaixo)
          use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PORTA_API}` },
        },
        {
          // B11-001 (T10): rode com `MOCK_FORNECEDOR_GRAFIAS=1 bash scripts/com-api-mock.sh bash -c 'cd e2e && E2E_API_URL=$API_URL pnpm exec playwright test --project=chromium-api-grafias'`.
          name: 'chromium-api-grafias',
          testDir: './tests-api',
          testMatch: /grafias/,
          use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PORTA_API}` },
        },
        {
          // Desempenho pela API (ADR 0003: F1 a F5 no navegador, A1 por requisição). Rode com `pnpm run test:perf:api`.
          name: 'perf-api',
          testDir: './perf',
          testMatch: /(perf|perf-api)\.spec\.ts/,
          use: {
            ...devices['Desktop Chrome'],
            viewport: { width: 1366, height: 768 },
            baseURL: `http://localhost:${PORTA_API}`,
            trace: 'off',
            screenshot: 'off',
          },
          fullyParallel: false,
          workers: 1,
          timeout: 120_000,
        },
      ]
    : [
        {
          name: 'chromium',
          use: { ...devices['Desktop Chrome'] },
          testIgnore: /semente-alt\.spec\.ts/,
        },
        {
          // Medição de performance (ADR 0003): desktop 1366x768, build de produção. Rode com `pnpm run test:perf`.
          name: 'perf',
          testDir: './perf',
          testIgnore: /perf-api\.spec\.ts/, // A1 pela API só existe no projeto `perf-api` (exige E2E_API_URL)
          use: {
            ...devices['Desktop Chrome'],
            viewport: { width: 1366, height: 768 },
            trace: 'off',
            screenshot: 'off',
          },
          fullyParallel: false,
          workers: 1,
          timeout: 120_000,
        },
        {
          name: 'chromium-semente-alt',
          use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PORTA_ALT}` },
          testMatch: /semente-alt\.spec\.ts/,
        },
        // Projetos móveis (F9c do K-074): rodam só os specs marcados com @movel. Toque, viewport e user agent vêm do dispositivo.
        {
          name: 'celular-chromium',
          use: { ...devices['Pixel 7'] },
          grep: /@movel/,
          testIgnore: /semente-alt\.spec\.ts/,
        },
        // Firefox e WebKit só no CI e só para os casos @smoke (XBR-01)
        ...(CI
          ? [
              {
                name: 'firefox',
                use: { ...devices['Desktop Firefox'] },
                grep: /@smoke/,
                testIgnore: /semente-alt\.spec\.ts/,
              },
              {
                name: 'celular-webkit',
                use: { ...devices['iPhone 14'] },
                grep: /@movel/,
                testIgnore: /semente-alt\.spec\.ts/,
              },
              {
                name: 'webkit',
                use: { ...devices['Desktop Safari'] },
                grep: /@smoke/,
                testIgnore: /semente-alt\.spec\.ts/,
              },
            ]
          : []),
      ],
})
