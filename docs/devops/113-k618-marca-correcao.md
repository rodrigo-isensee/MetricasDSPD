# K-618: marca de correção da data das duas marcas do pedido 098 (pedido 113)

Decisão do dono (27/11, P-K618-1): as marcas `098:vocabulario-times-novos` e `098:vocabulario-etapas-times-novos` foram gravadas na homolog com vigência 24/11, mas valem desde **19/11**. Histórico não se sobrescreve: as linhas antigas ficam; o código passa a ter duas marcas novas, com a data certa (`vigenteDesde: 2026-11-19` em `server/src/modulos/referencia/criterios-acelerato.ts`):

- `098:vocabulario-times-novos-vigencia-corrigida`
- `098:vocabulario-etapas-times-novos-vigencia-corrigida`

Nenhuma métrica é recalculada; só a marca no gráfico passa a existir em 19/11. Sem credencial neste texto.

## O que o DevOps roda na homolog

Depois de subir a imagem com este código, no pod/contêiner da homologação, a partir de `/repo/server`:

```
node --import tsx src/entradas/criterios-ac.ts
```

(é o script `ac:criterios`; usa o migrador, sem rede externa). É idempotente. A saída esperada é uma linha JSON com as duas referências novas:

```
{"vigenteDesdeSemDataPropria":"<hoje>","gravadas":["098:vocabulario-times-novos-vigencia-corrigida","098:vocabulario-etapas-times-novos-vigencia-corrigida"]}
```

Rodar de novo devolve `"gravadas":[]`. O `ac:criterios` já roda a cada `up` da VM (`105-implantacao-vm.md`), então o passo manual só é preciso se a homolog não passar por esse fluxo.

## Como conferir (só leitura)

```sql
SELECT v.vigente_desde, v.referencia, v.registrado_em, string_agg(m.metrica_id, ',' ORDER BY m.metrica_id) AS metricas
FROM dspd_core.ref_versao_criterio v
LEFT JOIN dspd_core.ref_versao_criterio_metrica m USING (versao_id)
WHERE v.dominio = 'acelerato' AND v.referencia LIKE '098:vocabulario-%'
GROUP BY v.versao_id ORDER BY v.registrado_em;
```

Esperado: quatro linhas. As duas antigas, com `vigente_desde` 2026-11-24 (intactas), e as duas `-vigencia-corrigida`, com `vigente_desde` 2026-11-19 e as mesmas métricas das antigas (`S1,S2,S3,S4,S10,EI_SUST` e `S1,S9,EI_SUST`). Use o prefixo do esquema da homolog no lugar de `dspd_core` se houver (`DSPD_SCHEMA_PREFIXO`).
