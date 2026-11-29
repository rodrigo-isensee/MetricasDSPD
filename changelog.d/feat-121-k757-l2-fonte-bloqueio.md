### Adicionado

- Migração 0058: coluna `fonte` ('comparacao' ou 'tempos', padrão 'comparacao') em `evt_bloqueio` e `fato_bloqueio`, com `down`; as linhas da via A ficam como estão e a API lê `fonte` em `fato_bloqueio` pelo GRANT de tabela inteira, sem coluna de pessoa (K-757 L2, E1.489, ADR 0041 item 4).
