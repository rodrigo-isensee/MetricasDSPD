# Pedido 106: segurança das cópias de trabalho (tudo dentro da proteção do terminal)

- **Modo:** implementar
- **Objetivo:** cumprir as ordens 3 e 5 do dono de 17/11 à noite (registradas no pedido 105): nenhum agente roda fora da proteção do terminal; todas as cópias de trabalho numa pasta única liberada na lista de escrita; toda cópia nova nasce com as dependências instaladas antes de qualquer brief.
- **Clareza:** 2 confirmado; 3 técnico; 0 suposição; 1 pergunta
- **Depende de:** nada. É a prioridade máxima e trava o paralelismo (ordem do dono "a maquin esta livre pode subir paralelimos" fica segurada até aqui).

## Escopo
- E1. Pasta única das cópias de trabalho dentro da proteção, com o texto do `.claude/settings.local.json` e os comandos exatos para o dono rodar no terminal dele · `confirmado`
- E2. Cópia nova nasce com as dependências instaladas (script de criação de cópia) · `confirmado`
- E3. `excludedCommands` (`pnpm`, `docker`, `psql`, `tsx` rodam sempre fora da proteção): o que quebra se sair e a recomendação ao dono · `técnico`
- E4. Mover as cópias em uso para a pasta única e apagar as worktrees antigas sem perder trabalho (nada sem commit, nada fora da origem) · `técnico`
- E6. Nada de .env nem senha no git: .gitignore também com *.pem, *.key, .pgpass, .netrc e .npmrc, e trava no commit e no CI contra senha (ordem do dono de 17/11) · `confirmado`
- E5. Paralelismo sobe depois da pasta única (mais agentes e METRICAS_DSPD_SUITE_VAGAS de 2 para 3, olhando a memória) · `técnico`

## Etapas
- E1.1 (devops-engineer): plano da pasta única em docs/devops/105-pasta-unica.md (etapa E7.602 do pedido 105, já em andamento), com o settings novo e os comandos ao dono.
- E1.2 (tech-lead): review do plano.
- E1.3 (security-engineer): parecer de segurança do plano (lista de escrita, rede, excludedCommands).
- E1.4 (dono): rodar os comandos no terminal dele.
- E1.5 (devops-engineer): conferir, dentro da proteção, que commit, testes e pronto rodam numa cópia da pasta única.
- E1.6 (security-engineer): parecer de segurança dos comandos da opção C (docs/devops/106-cofre.md) antes de o dono rodar.
- E1.7 (devops-engineer): volta dos comandos da opção C (A1 padrões ancorados, A2 lixeira e spike, A3 C.5 que prova; A4 a A6).
- E1.8 (security-engineer): revalidação de segurança dos comandos da opção C.
- E1.9 (devops-engineer): opção C, A7 (passo 2 da C.5 sem os arquivos de pastas negadas, 21 recusados) e A8 (limite do curinga).
- E1.10 (security-engineer): revalidação 2 da opção C (só A7 e A8).

## Fora do escopo
- Qualquer mudança no repositório do Forge (diretriz do dono: projeto não mexe no Forge, só sugere) · `confirmado`

## Suposições

## Perguntas na fila
- PERGUNTA (depois do E1.1): tirar ou não `pnpm`, `docker`, `psql` e `tsx` de `excludedCommands`, com a recomendação do time e o risco para os testes com banco e o e2e.

## Decisões do usuário (registro literal)
- decisões: as ordens e decisões do dono de 17/11 à noite estão no pedido 105 (ORDEM DO DONO de 2026-11-17 20:25 e DECISÃO DO DONO de 2026-11-17 20:26, "isso"; confirmação "recibo esta certo").
ORDEM DO DONO (2026-11-17 20:38): Comandos da pasta única (docs/devops/105-pasta-unica.md): quem roda é o assistente do app, no lugar do dono. → "Peça ao assistente e ele roda tudo"
ORDEM DO DONO (2026-11-17 20:56): Conferido agora sem ler conteúdo: .gitignore ignora .env e .env.* (exceto os .example); o git só tem .env.example, .env.homolog.example, server/.env.example e web/.env.example. Falta ignorar *.pem, *.key, .pgpass, .netrc e .npmrc e uma trava contra senha no commit. → "Nada dos env e senha devem ir para o git"
PERGUNTA AO DONO (2026-11-17 20:57): "PERGUNTA (de manhã): onde guardar os segredos da máquina (.env, cópias antigas de .env, dumps e roles da base, listas do Acelerato) e travar a leitura deles pelos agentes. Recomendação do time: um cofre só, /home/rodrigoisensee/cofre-metricas, com leitura negada por caminho no ~/.claude/settings.json do dono, mais a proteção ligada para toda sessão; o dono move os arquivos e liga a configuração no terminal dele."
DECISÃO DO DONO (2026-11-17 21:06): Resposta à pergunta de como proteger os arquivos de senha da máquina: C = só bloquear a leitura onde estão, sem mover nada (A cofre único e B apagar o que não serve, descartadas). → "C" · atributos: confere=seguro; forge=0.47.1

## Histórico
- 2026-11-17 20:40: pedido aberto pela divisão do pedido 105 (ordem 6 do dono: no máximo 50 etapas por pedido, por tema). A etapa E7.602 do 105 continua lá até o devops entregar; a revisão e o resto andam aqui.
- 2026-11-17 20:39: Segurança reprovou o plano (docs/security/106-pasta-unica.md): A1 .env copiado nos clones fica legível na proteção (052d e 056d já expõem hoje), A2 store-dir global, A3 falta allowUnsandboxedCommands false no settings do dono. Volta E7.605 ao devops; comandos ao assistente só depois da aprovação.
- 2026-11-17 20:40: Assistente (fila264): não muda o ~/.claude/settings.json do dono (allowUnsandboxedCommands false, A3); esse passo fica para o dono de manhã. O resto dos comandos ele roda um por vez, conferindo, e devolve antes de apagar dado sem cópia.
- 2026-11-17 20:57: Revalidação 2 reprovou (648abe4b): A13 segredos fora das cópias legíveis na proteção (~/.env-metricas-*, ~/backups-metricas com dumps e roles-*.sql, listas.json, .env de Metricas/MetricasDSPD-demo); A14 dono ainda rodaria em cópia gravável. Terceira reprovação: pela regra das 2 tentativas, o plano para e vira decisão do dono de manhã (cofre único com leitura negada por caminho no settings dele).
- 2026-11-17 21:50: brief selado docs/briefs/106-seguranca-copias-security-engineer-1.md 2f9a6056c5e7e7d7a8e9a98cf7aa75a53e4e0ee6946280a873ea7d79809648f3
- 2026-11-17 22:02: brief selado docs/briefs/106-seguranca-copias-devops-engineer-1.md 6e3c4831f3238eec0ab9a139789e120d019bed6822168146d04147940f075542
- 2026-11-17 22:05: brief selado docs/briefs/106-seguranca-copias-security-engineer-2.md 7580d9f6d793e24f284d0b2f8a48041259461c178d578f7b66e4f882698a91d1
- 2026-11-17 22:10: brief selado docs/briefs/106-seguranca-copias-devops-engineer-2.md 65d94bd7dae8353eacb9bef9d35eca6f55079357695ef4de020aa9c1a9604683
- 2026-11-17 22:10: brief selado docs/briefs/106-seguranca-copias-security-engineer-3.md 407dcb6533a6862baedfb08d7b03b68fe5be67714853681ee0ccec532a84cd34
- 2026-11-17 22:14: Revalidação 2 da opção C: A7 e A8 resolvidos; A9 novo na conferência C.5 (arquivo negado aparece como /dev/null, head -c0 tem sucesso, a conferência diria LEGIVEL e mandaria desfazer) e A10 (não desfazer diante de LEGIVEL). Erro vem do modelo da própria segurança (A3). Pela regra das 2 tentativas, paro o vai e volta: o dono roda de manhã só C.1 a C.3 (a proteção) e NÃO a C.5; a conferência fica com a segurança numa sessão nova, por stat (tipo do arquivo), sem ler conteúdo.
