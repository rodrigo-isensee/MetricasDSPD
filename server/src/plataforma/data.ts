/** Data civil (AAAA-MM-DD) em America/Sao_Paulo, calculada do relógio UTC pelo `Intl`: não depende do `TZ` do processo. */
export const hojeEmBrasilia = (agora: Date): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
