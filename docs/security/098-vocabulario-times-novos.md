---
tipo: revisao-seguranca
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: fix/098-vocabulario-times-novos
commit: 409cca1b047602c9e2a76ed664178d366a66ca70
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-19
---
# Review de segurança: 098, vocabulário dos times novos (E1.33)

Escopo: os commits f8aec2d4 e 409cca1b (delta `35f819b8e..409cca1b`, 10 arquivos); o merge da `fix/098-a2-rotulos-origem` que entrou na branch tem review próprio e fica fora.

## Gatilhos
Gatilhos: dados pessoais (lista de nomes de domínio vinda do Acelerato, plano 098); regra de credenciais do CLAUDE.md.

## Achados

## Sondas

## Detalhe dos achados
Sem achado. O que foi conferido, com evidência:

- **Nenhum valor é nome de pessoa, e-mail ou cliente.** Os valores novos de `docs/architecture/fontes/acelerato-dominio.json` são 25 etapas (linhas 87 a 111), 3 prioridades PADRÃO (137 a 139) e 29 categorias (283 a 311). Todos são nomes de etapa de fluxo, nível de prioridade ou categoria de serviço (família, sistema e tipo de trabalho: PROTHEUS, SENIOR, FLUIG, BI, GMUD, RDM). Termos que poderiam parecer de pessoa ou terceiro são genéricos: `TERCEIROS` (291) e `EQUIPE INTERNA` (299) são classes de atendimento; `MINHA UNIFIQUE` (302) é o aplicativo da própria organização, já presente na linha 37; `(Usuários)` em etapa já existia. Nenhum `@`, URL ou identificador numérico de usuário no arquivo (grep sem resultado). Nomes de sistema e marca seguem a decisão do dono de 2026-11-12 15:27 (tratados como time/sistema, não cliente).
- **Allow-list de campos segue fechada.** `server/src/modulos/acelerato/allow-list.ts` não muda no delta revisado; o vocabulário só acrescenta valores a listas já existentes (`etapa`, `prioridade`, `categoria`), sem chave nova no arquivo nem coluna nova. Nome, e-mail, `usuarioKey`, título e descrição continuam fora.
- **Código:** `server/src/modulos/acelerato/normalizador.ts:50-52` acrescenta três nomes exatos ao mapa de prioridade (P4, decisão P-098-V1); `packages/metricas/src/acelerato/totalizadores.ts:113-133` só amplia conjuntos de classificação de etapa (Q1, Q2); `server/src/modulos/referencia/criterios-acelerato.ts:84-95` registra as duas mudanças de critério (T2.6). Nada de rede, SQL, credencial ou dado de pessoa.
- **Testes:** os casos novos em `server/tests/dominio-acelerato-real.test.ts` e `packages/metricas/src/acelerato/ei-sust.test.ts` usam só nomes de domínio; nenhum dado pessoal.
- **Credenciais:** nenhuma no delta (inspeção do diff por apikey, token, senha, e-mail; sem resultado).

## Riscos aceitos e ferramentas
Sem risco aceito. Ferramenta ausente no ambiente: o varredor de segredos (não está no PATH; não instalado, `R-CUSTO`); a verificação de credenciais foi por inspeção do diff. A suíte inteira fica para o CI do PR.
