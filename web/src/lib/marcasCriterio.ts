/**
 * Chave de ambiente das marcas e dos avisos de mudança de critério (T2.6), decisão 42a do dono:
 * padrão DESLIGADO: sem a variável (ou com qualquer valor que não seja `ligada`) nada se desenha; só
 * `VITE_MARCAS_CRITERIO=ligada` mostra. O build da homologação vem de um pipeline que o time não edita,
 * por isso o padrão fica desligado para valer já.
 * ATENÇÃO (regra T2.6): a produção precisa do `--build-arg VITE_MARCAS_CRITERIO=ligada` (ARG em
 * docker/web/Dockerfile), passado pelo DevOps antes de publicar; sem ele a produção sai sem as marcas.
 * O registro continua vindo do servidor e a página Dados segue listando-o; só o que se desenha nos
 * gráficos e nos cartões passa por aqui (ponto comum). Lida a cada chamada, nunca no carregamento do módulo.
 */
export function marcasCriterioLigadas(): boolean {
  const v = (import.meta.env as Record<string, string | undefined>).VITE_MARCAS_CRITERIO
  return v?.trim().toLowerCase() === 'ligada'
}

/** As marcações a desenhar: todas com a chave `ligada`, nenhuma sem ela (padrão). */
export function marcacoesVisiveis<T>(marcacoes: readonly T[]): readonly T[] {
  return marcasCriterioLigadas() ? marcacoes : []
}
