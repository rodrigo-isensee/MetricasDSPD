---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k174-k274-arquitetura
commit: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Review do discovery do K-274 (pedido 112, E1.10)

Esta instância não escreveu o discovery. Ele ainda não foi commitado. Revisei `docs/architecture/112-k274-todos-os-times.md` na árvore da worktree `arq-112`, na branch `docs/112-k174-k274-arquitetura`, com head `b040fb7e` e sha256 `37a89e46…6b94`. As afirmações foram conferidas no código da mesma árvore:

- `server/migrations/0045_bm_nomes_times.ts`, com 45 nomes, os inativos 24 e 25 e a unificação 127→20 e 220→10;
- `deploy/sql/0045_bm_nomes_times.sql`;
- as colunas de `ref_workflow`, `ref_time` e `ref_time_workflow` (0018), de `dim_card` (0006) e de `ctl_coleta` (0002);
- `pgmigrations` em `migrar.ts:91`;
- a projeção que grava `tarefa = 'projecao'` (`projetor.ts:386`);
- os papéis em `deploy/sql/00_papeis_e_banco.sql`.

Não rodei nada no banco nem a suíte: o documento é só texto.

## Parecer

**Aprovado.** Os achados são recomendados e não travam o T0.

- **A 0045 na develop e na homolog (§0, §3): confere.** A migração e o SQL de deploy estão na árvore. O discovery corrige a premissa do brief sem inferir o que não se vê no repositório: se a migração rodou no banco da homologação e se houve projeção depois dela. Essas duas dúvidas viram a consulta H-1.
- **Os 47 nomes provisórios e a projeção (§1.1): confere.** A 0045 fecha a vigência antiga e insere a nova, sem sobrescrever histórico. O `dim_card` é projeção derivada e é refeito por card. O `bm:projetar --reconstruir` logo depois da migração é o passo certo. H-2, com 0 times provisórios, 0 cards provisórios e 48 ativos, é o critério observável.
- **Lotes T0 a T2: aprovados.** T0 só lê, T1 só age conforme o resultado da H-1, e T2 reconfere. Se a 0045 abortar, o trabalho volta ao arquiteto, sem correção à mão.
- **B0, B2 e B3: aprovados.** A renumeração da migração do workflow 333 para a 0046 está certa, porque a 0044 foi usada pelo `habilitado` e a 0046 está livre. B2 espera a ADR 0032, que ainda não existe em `docs/architecture/adr/`. O motivo do 333 vem do operador, e sem resposta à P-098-S1 a carga recusa. Mantém-se a ordem do CLAUDE.md: primeiro a configuração, depois a coleta.
- **C1, C2 e A3: aprovados.** Cada workflow sem time vira pergunta ao dono, nunca inferência. Nome de setor passa pelo `security-engineer`. A3 fica no repositório do front, sem lista de equipe nem pessoa.
- **Riscos: conformes.**
  - Pessoa: K5 e o gatilho `dados-pessoais`. A H-3 lista nomes de workflow, e a saída fica fora do repositório.
  - Fontes separadas: os trilhos T/B/C e A não se cruzam, e nenhuma consulta junta as duas bases.
  - Nada escrito no Acelerato: §2 e A3.

  A divergência entre o CLAUDE.md, que fala em API, e o coletor, que lê MySQL (ADR 0023), está registrada como achado anterior do 098 e não é deste cartão.

- **Perguntas ao dono: bem formadas.** São as perguntas P-098-S1, P-112-K274-1 e P-112-K274-2 e a nota de configuração. Cada uma diz o que trava e traz recomendação quando há uma.
- **Gatilhos `banco` e `dados-pessoais`:** o parecer é do `security-engineer`, e eu não o refaço. Lote com nome novo volta a ele, como o discovery já diz.
- **Branches locais do 098 (§3, linha 60):** a limpeza é minha. O `git cherry` contra a `develop` não decide, porque os merges foram por squash. Fica para a limpeza do fechamento, conferida pelo conteúdo.

## Achados

- A1 (recomendado) docs/architecture/112-k274-todos-os-times.md:84 · O texto diz "papel de leitura que já usam", mas o comando usa -U dspd_coletor, que é papel de escrita. Usar um papel só de leitura com SELECT nessas tabelas ou escrever que a leitura é garantida só pelo READ ONLY.
- A2 (recomendado) docs/architecture/112-k274-todos-os-times.md:112 · "H-2 zerado" decide sem conferir times_ativos = 48, que a linha 93 dá como esperado. Incluir os 48 ativos na regra de decisão, para que uma inativação a mais não passe como resolvida.
