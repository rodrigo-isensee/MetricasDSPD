### Alterado

- Aba Apontamento (pedido 113, K-668, decisão do dono de 2026-11-26): `distribuicao.porProjeto` traz só projetos (tipo Projeto no quadro do Gerente), sem a linha `sem-projeto`; a parte de cada projeto e o piso de 20 apontamentos contam só o que é projeto, e o achado `concentracao-em-projeto` é sobre as horas de projeto, sem `horasSemProjeto`. `base`, `porTipo` e `porSubgrupo` não mudam. Forma da resposta igual; o front soma `porProjeto` para o total de projeto.

### Mudanças que quebram

- Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock em 0.9.2, os três na mesma versão (pedido 113, K-668, E18.419). A 0.9.2 muda o significado de `distribuicao.porProjeto` (sem a linha `sem-projeto`, percentual sobre as horas de projeto); um front 0.7.0 que ainda desenha a linha sem projeto ou usa o total da lista como todas as horas mostra números diferentes. Em 0.x a MINOR absorve o que seria MAJOR. Ordem: publicar a 0.9.2 antes de o front fixá-la.
