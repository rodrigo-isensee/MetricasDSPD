/** Só a parte usada pelos testes (K-667); o pacote publicado traz os tipos completos, aqui não se copiam. */
export interface EsquemaPublicado {
  safeParse(valor: unknown): { success: boolean };
}
export const SCHEMAS_RESULTADO: Record<string, EsquemaPublicado>;
export const SCHEMAS_RESULTADO_LEITURA: Record<string, EsquemaPublicado>;
