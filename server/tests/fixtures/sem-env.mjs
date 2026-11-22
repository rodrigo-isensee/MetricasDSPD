// Stub do .env (K-534): carregado por --import ou NODE_OPTIONS, torna process.loadEnvFile um no-op; nenhum .env da máquina entra no filho.
import process from 'node:process'
process.loadEnvFile = () => undefined
