---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k536-selo-atualizando
commit: d90fb5924f60e12d77692c7737e2e8faab32de22
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-21
---

# Review: K-536, selo "Atualizando..." sem empurrar o cabeçalho a 375 px (112-prontos-e-recomendados, E1.177)

Diff revisado: `91f7cea0..d90fb592`, 1 commit, 1 arquivo: `docs/ux/112-k536-selo-atualizando.md` (+58, só documentação; sem código, teto H1 não se aplica). Classe T. O brief traz `Revisar-sha` igual ao `Base-sha` (91f7cea0); o commit revisado é o head da branch, d90fb592, e é ele que este parecer cobre.

Conferido contra o front, só leitura, na worktree `front-k516-k458` (head 3d474bd): `web/src/components/ui/CartaoMetrica.tsx:244-330`, `web/src/components/ui/ContextoPainel.tsx:88-95`, `e2e/tests/atualizando-contraste-k450.spec.ts` e `docs/ux/112-k497-revisao.md`. Testes não rodados (integração do back em curso, conforme o brief).

## Conferência

- **Defeito descrito bate com o código e o e2e.** O selo é um `span` `aria-hidden` com `data-testid="atualizando-barra-<código>"` dentro de `selos-<código>` (`flex flex-wrap`, `CartaoMetrica.tsx:300-330`); o e2e K-516 (`atualizando-contraste-k450.spec.ts:66-131`) está com `test.fail` e mede `header` e a linha dos selos antes e durante. Os números (309 de 335 px, 100 px, 216 para 246 px) são os do comentário do e2e.
- **Coerência com a revisão do K-497.** A recomendação A1 da segunda volta (`112-k497-revisao.md:60`) pede exatamente "reservar a linha ou deixar o selo ao lado do botão Recolher". A especificação escolhe a segunda com a primeira como reserva: segue a UX anterior, não a contraria.
- **Acessibilidade.** `aria-hidden` no selo e anúncio só pela região `aria-live` única (`ContextoPainel.tsx:88-95`, "Atualizando painel" / "Painel atualizado") é o que o código já faz; o `aria-busy` do cartão existe (`CartaoMetrica.tsx:235`). CA-4 confere isso e é mensurável.
- **Critérios de aceite.** CA-1, CA-2 e CA-5 são igualdade de `getBoundingClientRect().height` do `header`, o mesmo instrumento do e2e atual; CA-3 é mensurável por posição (mesmo `top` do Recolher); CA-6 é verificável pela retirada do `test.fail`. Todos independem de qual das duas soluções o front escolher.
- **Decisões do dono.** As seis linhas `DECISÃO DO DONO` do pedido tratam de escopo, T0, teto de branches, test:trava e cartões do Forge; nenhuma toca o cabeçalho do cartão nem o selo. A posição do selo veio de revisão de UX (K-497), como a especificação declara. Nenhuma regra inviolável do `CLAUDE.md` alcançada (só posição de elemento visual).
- **Hipótese da largura.** Declarada como hipótese, com reserva e aceite que não depende dela: tratamento correto. A plausibilidade é baixa a 375 px (A1 abaixo), o que só pesa na escolha do front, não no merge da especificação.

## Achados

- A1 (recomendado) docs/ux/112-k536-selo-atualizando.md:29 · Título e ações são filhos separados de um flex-wrap (CartaoMetrica.tsx:245-254); a 375 px as ações (Nota, Tabela, Ocultar, Recolher) já ocupam a linha delas. Encurtar o título não libera espaço ali e o selo pode quebrar a linha das ações; o front mede antes e cai na reserva A se faltar.
- A2 (recomendado) docs/ux/112-k536-selo-atualizando.md:52 · O e2e atual mede só antes e durante a 375 px e não cobre 768; o 1280 mede o cartão, não o header. CA-6 exige estender o teste (depois, 768 e 1280 no header). Dizer também que o data-testid atualizando-barra-<código> se mantém: os três testes o usam.
- A3 (recomendado) docs/ux/112-k536-selo-atualizando.md:32 · O comportamento a 320 px / zoom 200% (altura igual com e sem selo) não tem critério de aceite; acrescentar um CA ou declarar que fica fora do e2e.
