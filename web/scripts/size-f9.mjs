// F9 (ADR 0003): o núcleo do mock chega por dois caminhos que nunca são baixados juntos:
// o chunk do Worker (`nucleoMock.worker-*`) ou o fallback em processo (os demais chunks mock), que vale só em
// ambiente sem `Worker` (ADR 0021, seção 4); Worker que falha ao subir vira erro visível, não aciona o fallback.
// O pior caminho real é o maior dos dois, não a soma.
export const ehChunkDoWorker = (arquivo) => /^nucleoMock\.worker-/.test(arquivo)

export function medirF9(linhas) {
  const mock = linhas.filter((l) => l.tipo === 'mock')
  const soma = (xs) => xs.reduce((s, l) => s + l.gz, 0)
  const worker = soma(mock.filter((l) => ehChunkDoWorker(l.f)))
  const fallback = soma(mock.filter((l) => !ehChunkDoWorker(l.f)))
  return { worker, fallback, pior: Math.max(worker, fallback) }
}
