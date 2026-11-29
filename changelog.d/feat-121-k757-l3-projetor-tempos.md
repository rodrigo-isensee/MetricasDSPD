### Adicionado

- Projetor do BusinessMap grava o bloqueio pela lista de tempos do card (`block_times`) com `fonte = 'tempos'` em `evt_bloqueio` e `fato_bloqueio`, ao lado da via A (`comparacao`), com `derivarBloqueiosPorTempos` e as notas `bloqueio_<nota>` da ADR 0041; sem gasto de cota, histórico nunca sobrescrito (K-757 L3, E1.506).

### Corrigido

- `lerBloqueios` lê só `fonte = 'comparacao'` até a troca por base do L4, para as duas fontes não serem somadas (K-757 L3, E1.506).
