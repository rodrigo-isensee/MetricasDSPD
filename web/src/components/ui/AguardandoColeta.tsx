/**
 * Bloco reservado enquanto o estado da coleta não chega (E1 do K-074, P10): mantém a altura de uma tela
 * (sem salto de layout) e diz o que acontece, em vez de ficar em branco. O `data-testid` é o que os testes
 * e o E2E esperam sumir quando o painel está pronto.
 */
export function AguardandoColeta() {
  return (
    <div className="min-h-screen" data-testid="aguardando-coleta">
      <p role="status" className="text-sm text-texto-2">
        Verificando a última coleta…
      </p>
    </div>
  )
}
