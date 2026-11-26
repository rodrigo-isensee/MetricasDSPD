/* PROTOTIPO descartavel (pedido 117). Catalogo real de packages/contratos/src/cartoes.ts, sem a Percepcao de valor (PV1), que fica fora da escolha.
   Formato: [codigo, rotulo, secaoTitulo, grupoPadrao] com 'n' = nucleo (no painel) e 'c' = complementar. */
window.PAINEIS = {
  operacional: { rotulo: 'Operacional', itens: [
    ['O2','Idade do trabalho em progresso','Visão diária','n'],['BLOQUEADOS','Bloqueados agora','Visão diária','n'],['O1','Trabalho em progresso e limite','Visão diária','n'],
    ['O3','Tempo de ciclo','Tempo','n'],['O9','Os três relógios do pedido','Tempo','n'],['O4','Vazão semanal','Fluxo','n'],
    ['O12','Acordos e vencidos','Compromissos','n'],['O10','Envelhecimento do backlog','Backlog','n'],['O7','Entrada × saída por tipo','Backlog','n'],
    ['O15','Onde os bugs são encontrados','Qualidade','n'],['O18','Entregas com e sem bug','Qualidade','n'],['EI-FL1','Espera invisível · Operacional','Espera invisível','n'],
    ['O5','Eficiência de fluxo','Por que demora?','c'],['O6','Previsibilidade','Por que demora?','c'],['O8','Tamanho das demandas','Por que demora?','c'],
    ['O11','Composição do backlog','O que entra?','c'],['O14','Origem da demanda','O que entra?','c'],['O13','Vazão de defeitos','Qualidade','c'],['O16','Estoque e idade de bugs','Qualidade','c']] },
  sustentacao: { rotulo: 'Operacional · Sustentação', itens: [
    ['S2','Aderência ao SLA','Prazos','n'],['S1','Primeiro atendimento e restauração','Prazos','n'],['S3','Volume mensal por prioridade','Volume e resolução','n'],
    ['S4','Onde o chamado foi resolvido','Volume e resolução','n'],['S5','Motivos da escalação','Escalação, encerramento e reclassificação','n'],
    ['S6','Motivos de encerramento','Escalação, encerramento e reclassificação','n'],['S7','Reclassificação','Escalação, encerramento e reclassificação','n'],
    ['EI-SUST','Espera invisível · Sustentação','Espera','n'],
    ['S9','Tempo em pendência','Por que demora?','c'],['S10','Fila de atribuição','Por que demora?','c'],['S8','Taxa de reabertura','Qualidade','c'],
    ['S11','Avaliação de Problema','Qualidade','c'],['O17','Defeitos por causa raiz e sistema','Qualidade','c'],['S12','Volume por sistema','O que entra?','c']] },
  tatico: { rotulo: 'Tático', itens: [
    ['T2','Aderência ao SLE','Estamos cumprindo o que publicamos?','n'],['T1','Lead time ponta a ponta','Estamos cumprindo o que publicamos?','n'],['T5','Demanda de falha','Estamos cumprindo o que publicamos?','n'],
    ['T4','Demanda × capacidade','O que entra, e o que sai da fila?','n'],['T3','Alocação da capacidade','O que entra, e o que sai da fila?','n'],
    ['T9','Avanço real e escopo','Os projetos estão avançando?','n'],['T7','Fluxo de frentes','Os projetos estão avançando?','n'],['EI-FL2','Espera invisível · Tático','Espera invisível','n'],
    ['T6','Previsão probabilística','Quando fica pronto?','c'],['T8','Sprint','Estamos cumprindo o plano?','c'],['T11','Sazonalidade da chegada','O que entra, e quando?','c'],
    ['T12','Qualidade da entrada por área','O que entra, e quando?','c'],['T10','Tempo de terceiros','De quem depende o prazo?','c'],['T13','Dependências entre quadros','De quem depende o prazo?','c'],
    ['T14','Participação do meu time no projeto','De quem depende o prazo?','c']] },
  estrategico: { rotulo: 'Estratégico', itens: [
    ['E1','Lead time de projetos','Quanto tempo leva decidir e entregar?','n'],['E2','Capacidade por objetivo estratégico','As entregas refletem as prioridades?','n'],
    ['E3','Entrega × resultado','As entregas refletem as prioridades?','n'],['EI-FL3','Espera invisível · Estratégico','Espera invisível','n'],
    ['E9','Projetos aguardando início','Estamos terminando ou só começando?','c'],['E4','Iniciadas × concluídas','Estamos terminando ou só começando?','c'],
    ['E5','Previsão de término','Quando termina?','c'],['E6','Datas do portfólio','Quando termina?','c'],['E7','Entregas por sistema','Onde o parque se concentra?','c'],
    ['E8','Concentração de conhecimento','Onde o parque se concentra?','c']] }
};
/* Estado so do prototipo (localStorage proprio). Forma: { painel: { off: [codigos], onde: { codigo: 'painel'|'compl' } } }; 'onde' guarda so o que difere do padrao. */
window.CHAVE = 'proto-117-preferencias';
window.lerEstado = function () { try { return JSON.parse(localStorage.getItem(window.CHAVE)) || {}; } catch (e) { return {}; } };
window.gravarEstado = function (s) { try { localStorage.setItem(window.CHAVE, JSON.stringify(s)); return true; } catch (e) { return false; } };
window.ondeEfetivo = function (est, p, it) {
  var o = ((est[p] || {}).onde || {})[it[0]];
  return o || (it[3] === 'n' ? 'painel' : 'compl');
};
