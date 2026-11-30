import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parse } from 'yaml'
import { describe, expect, it } from 'vitest'
import { ARQUIVO_COMPOSE, PROJETO, SEGREDOS_OBRIGATORIOS } from './ambiente.ts'

const raiz = resolve(import.meta.dirname, '../../..')
const ler = (caminho: string): string => readFileSync(resolve(raiz, caminho), 'utf8')
const yaml = <T = Record<string, unknown>>(caminho: string): T => parse(ler(caminho)) as T

interface Servico {
  ports?: string[]
  mem_limit?: string
  environment?: Record<string, string>
  restart?: string
}
interface Compose {
  name: string
  services: Record<string, Servico>
  volumes: Record<string, unknown>
}

describe('docker-compose.homolog.yml', () => {
  const compose = yaml<Compose>(ARQUIVO_COMPOSE)
  const servicos = Object.entries(compose.services)

  it('usa projeto e volume próprios, distintos do ambiente de dev', () => {
    expect(compose.name).toBe(PROJETO)
    expect(Object.keys(compose.volumes)).toEqual(['dspd-homolog-pg-data'])
    expect(Object.keys(yaml<Compose>('docker-compose.yml').volumes)).not.toContain(
      'dspd-homolog-pg-data',
    )
  })
  it('publica portas só em 127.0.0.1 e fora das de dev', () => {
    const portas = servicos.flatMap(([, s]) => s.ports ?? [])
    expect(portas).toHaveLength(3)
    for (const porta of portas)
      expect(porta).toMatch(/^127\.0\.0\.1:\$\{HOMOLOG_[A-Z]+_PORT:-(15432|13000|18080)\}:/)
  })
  it('limita a memória e não reinicia sozinho em todos os serviços', () => {
    for (const [nome, s] of servicos) {
      expect(s.mem_limit, nome).toMatch(/^\d+m$/)
      expect(s.restart, nome).toBe('no')
    }
  })
  it('exige todos os segredos e não traz senha padrão de dev', () => {
    const texto = ler(ARQUIVO_COMPOSE)
    for (const chave of SEGREDOS_OBRIGATORIOS) expect(texto).toContain(`\${${chave}:?`)
    expect(texto).not.toMatch(/_dev\b/)
    expect(texto).not.toMatch(/troque-me/)
  })
  it('mantém o webhook desligado', () => {
    const texto = ler(ARQUIVO_COMPOSE)
    expect(texto).not.toContain('PG_WEBHOOK_URL:')
    expect(texto).not.toContain('WEBHOOK_BM_SEGREDO:')
  })
})

describe('.env.homolog.example', () => {
  it('lista todos os segredos sem valor e fica versionável', () => {
    const exemplo = ler('.env.homolog.example')
    for (const chave of SEGREDOS_OBRIGATORIOS)
      expect(exemplo).toMatch(new RegExp(`^${chave}=$`, 'm'))
    expect(ler('.gitignore')).toContain('!.env.homolog.example')
  })
})

interface Job {
  name?: string
  needs?: string | string[]
  if?: string
  permissions?: Record<string, string>
  steps?: { uses?: string; with?: Record<string, string> }[]
}
interface Workflow {
  on: Record<string, unknown>
  permissions?: Record<string, string>
  jobs: Record<string, Job>
}

describe('workflows de homologação', () => {
  const homolog = yaml<Workflow>('.github/workflows/homolog.yml')
  const aprovada = yaml<Workflow>('.github/workflows/homolog-aprovada.yml')
  const ci = yaml<Workflow>('.github/workflows/ci.yml')

  it('o portão roda no push em homolog, no agendamento noturno e sob demanda', () => {
    expect(homolog.on).toMatchObject({ push: { branches: ['homolog'] } })
    expect(Object.keys(homolog.on).sort()).toEqual(['push', 'schedule', 'workflow_dispatch'])
  })
  it('o portão cobre banco, e2e, perf, migração e smoke, e nenhum job escreve nada', () => {
    expect(Object.keys(homolog.jobs)).toEqual(
      expect.arrayContaining([
        'escopo',
        'portao-docs',
        'qualidade',
        'banco',
        'e2e',
        'perf',
        'migracao-smoke',
        'portao',
      ]),
    )
    expect(homolog.permissions).toEqual({ contents: 'read' })
    expect(Object.values(homolog.jobs).filter((j) => j.permissions !== undefined)).toEqual([])
    expect(ler('.github/workflows/homolog.yml')).not.toMatch(/statuses|gh api/)
  })
  it('o portão depende dos jobs de código e os avalia, e o nome do job carrega o SHA', () => {
    const jobs = ['qualidade', 'banco', 'e2e', 'perf', 'migracao-smoke']
    expect(homolog.jobs.portao?.needs).toEqual(
      expect.arrayContaining(['escopo', 'portao-docs', ...jobs]),
    )
    const texto = ler('.github/workflows/homolog.yml')
    for (const job of jobs) expect(texto).toContain(`needs.${job}.result`)
    expect(homolog.jobs.portao?.name).toBe('portao ${{ needs.escopo.outputs.sha }}')
  })
  it('toda action de terceiros está fixada por SHA e a branch do PR só chega ao run por env', () => {
    for (const arquivo of [
      '.github/workflows/ci.yml',
      '.github/workflows/homolog.yml',
      '.github/workflows/homolog-aprovada.yml',
      '.github/actions/preparar/action.yml',
      '.github/actions/playwright/action.yml',
    ])
      for (const [, uso] of ler(arquivo).matchAll(/uses:\s*(\S+)/g))
        if (!uso?.startsWith('./')) expect(uso, arquivo).toMatch(/@[0-9a-f]{40}$/)
    const aprovadaTexto = ler('.github/workflows/homolog-aprovada.yml')
    expect(aprovadaTexto).not.toContain('pull_request_target')
    expect(aprovadaTexto).not.toMatch(/run:[^\n]*\$\{\{/)
  })
  it('documentação roda só o docs:check', () => {
    expect(homolog.jobs['portao-docs']?.if).toContain("== 'docs'")
    for (const nome of ['qualidade', 'banco', 'e2e', 'perf', 'migracao-smoke'])
      expect(homolog.jobs[nome]?.if, nome).toContain("== 'codigo'")
  })
  it('homolog-aprovada lê a regra da BASE do PR, nunca da branch candidata', () => {
    const passos = aprovada.jobs['homolog-aprovada']?.steps ?? []
    const checkout = passos.find((p) => p.uses?.startsWith('actions/checkout@'))
    expect(checkout?.with?.ref).toBe('${{ github.event.pull_request.base.sha }}')
  })
  it('homolog-aprovada vale só para PR na main e só lê', () => {
    expect(aprovada.on).toEqual({
      pull_request: {
        branches: ['main'],
        types: ['opened', 'synchronize', 'reopened', 'ready_for_review'],
      },
    })
    expect(aprovada.jobs['homolog-aprovada']?.name).toBe('homolog-aprovada')
    expect(aprovada.permissions).toEqual({ contents: 'read', actions: 'read' })
  })
  it('o perf (com Lighthouse) roda também no PR para homolog (gate 2)', () => {
    expect(ci.jobs.perf?.if).toContain("github.base_ref == 'homolog'")
    expect(ci.jobs.perf?.if).toContain("github.base_ref == 'main'")
  })
  it('o CI atual mantém os jobs obrigatórios e o banco roda sempre em PR para homolog e main', () => {
    for (const nome of ['rapida', 'testes', 'banco', 'build', 'e2e'])
      expect(ci.jobs[nome]?.name).toBe(nome)
    expect(ci.jobs.banco?.if).toContain("github.base_ref == 'homolog'")
    expect(ci.jobs.banco?.if).toContain("github.base_ref == 'main'")
  })
})

describe('segredos do init do Postgres (B-1: nenhuma senha padrão em homologação)', () => {
  const init = ler('docker/postgres/init/01-databases-papeis.sh')
  const usadas = [...new Set([...init.matchAll(/\$\{?(DSPD_PWD_[A-Z]+)/g)].map((m) => m[1]))]

  it('não tem valor padrão (`:-`) para variável alguma', () => {
    expect(init).not.toMatch(/\$\{[A-Z_]+:-/)
    expect(init).not.toMatch(/_dev/)
  })
  // Exceção nominal (decisão do dono, pedido 119 E1.255, A3): o papel dspd_api_capacidade usa senha FIXA e não secreta de homologação, literal no compose.
  const SENHA_FIXA = 'DSPD_PWD_CAPACIDADE'
  const exigidas = usadas.filter((c) => c !== SENHA_FIXA)
  it('só usa senhas que são segredos obrigatórios da homologação (salvo a senha fixa da capacidade)', () => {
    expect(usadas.length).toBeGreaterThanOrEqual(7)
    for (const chave of exigidas)
      expect(SEGREDOS_OBRIGATORIOS as readonly string[]).toContain(chave)
    expect(SEGREDOS_OBRIGATORIOS as readonly string[]).not.toContain(SENHA_FIXA)
  })
  it('as repassa ao Postgres do compose de homologação, obrigatórias (a da capacidade, fixa)', () => {
    const texto = ler(ARQUIVO_COMPOSE)
    for (const chave of exigidas) expect(texto).toContain(`${chave}: \${${chave}:?`)
    expect(texto).toContain(`${SENHA_FIXA}: capacidade_homolog`)
  })
  it('o laço de segredos da CI de homologação gera todas elas', () => {
    const laco = ler('.github/workflows/homolog.yml').match(/for chave in ([^;]+); do/)?.[1] ?? ''
    for (const chave of SEGREDOS_OBRIGATORIOS) expect(laco.split(/\s+/)).toContain(chave)
  })
  it('o .env.example (dev) lista toda senha usada pelo init (vazia vale: o compose usa o padrão de dev)', () => {
    const exemplo = ler('.env.example')
    for (const chave of usadas) expect(exemplo).toMatch(new RegExp(`^${chave}=`, 'm'))
  })
  it('o compose de dev as repassa ao Postgres, com padrão *_dev', () => {
    const texto = ler('docker-compose.yml')
    for (const chave of usadas)
      expect(texto).toMatch(new RegExp(`${chave}: \\$\\{${chave}:-[a-z]+_dev\\}`))
  })
  it('workflows e scripts que sobem o Postgres do projeto definem todas elas', () => {
    for (const arquivo of [
      '.github/workflows/ci.yml',
      '.github/workflows/homolog.yml',
      '.github/workflows/restauracao.yml',
    ])
      for (const chave of usadas)
        expect(ler(arquivo), `${arquivo} ${chave}`).toMatch(new RegExp(`${chave}: `))
    const docker =
      ler('.github/workflows/restauracao.yml').match(/docker run[\s\S]*?postgres:17/)?.[0] ?? ''
    for (const chave of usadas) expect(docker, chave).toContain(`-e ${chave}`)
    for (const chave of usadas.filter((c) => c !== 'DSPD_PWD_MIGRADOR'))
      expect(ler('scripts/test-pg.sh'), chave).toContain(chave)
  })
  it('o reparar-papeis.sh exige a senha do papel dspd_pesquisa', () => {
    expect(ler('docker/postgres/reparar-papeis.sh')).toContain('${DSPD_PWD_PESQUISA:?')
  })
  it('E1.267: o ALTER ROLE da senha da capacidade só roda em homologação, e o deploy roda o passo antes da migração', () => {
    const script = ler('docker/postgres/reparar-papeis.sh')
    expect(script).toMatch(
      /if \[ "\$\{DSPD_AMBIENTE:-\}" = "homologacao" \]; then[\s\S]*ALTER ROLE dspd_api_capacidade LOGIN PASSWORD %L[\s\S]*\nfi/,
    )
    const compose = ler(ARQUIVO_COMPOSE)
    const papeis = compose.match(/\n {2}papeis:[\s\S]*?\n {2}migrate:/)?.[0] ?? ''
    expect(papeis).toContain('DSPD_AMBIENTE: homologacao')
    expect(papeis).toContain('DSPD_PWD_CAPACIDADE: capacidade_homolog')
    expect(papeis).toContain('reparar-papeis.sh')
    expect(compose).toContain('papeis: { condition: service_completed_successfully }')
    for (const outro of ['docker-compose.yml', 'docker-compose.prod.yml'])
      expect(ler(outro)).not.toContain('DSPD_AMBIENTE')
  })
})
