# Journal

O que aconteceu nesta SPEC e por quê, na ordem. Só cresce. O que vale hoje está no main.md e nas áreas.

- 2027-01-02 17:30 · **decisão** — o código que torna os módulos públicos só entra depois da assinatura do dono; o kit foi lido da produção (1f91d71)
- 2027-01-02 17:30 · **modelo** — Cinco pontos para você decidir
- 2027-01-02 17:33 · **usuário** — "ok nos 5, pode aplicar os ajustes"
- 2027-01-02 17:33 · **decisão** — os 5 pontos do kit aprovados pelo dono; a assinatura da física, dos textos e da usabilidade ainda falta
- 2027-01-02 17:34 · **modelo** — Nada mudou no site publicado. O que falta: entendi seu ok como resposta aos cinco pontos, não como aprovação da entrega inteira.
- 2027-01-02 17:34 · **usuário** — "revisei e aprovo os dois módulos, pode publicar"
- 2027-01-02 17:41 · **modelo** — O check `docs` falhou, então não faço o merge ainda.
- 2027-01-02 17:41 · **modelo** — O que falhou: o check `docs`, que agora só aceita o PR com a SPEC fechada. Ela não fecha porque o contrato exige testar os links em produção depois do merge, ou seja, um espera o outro. Na entrega 3B o merge saiu antes do fechamento porque o check era outro. O GitHub permite, porque a `main` não tem proteção.
- 2027-01-02 18:00 · **usuário** — "pode adiar a prova de produção e seguir com o merge"
- 2027-01-02 18:00 · **contrato** — ficou para depois "entrega producao-3c: every 3C scene opens from a shared link on production after the merge | manual: BASE_URL=https://relativityplayground.com npx playwright test starflight general-relativity --grep url". Usuário: "pode adiar a prova de produção e seguir com o merge"
- 2027-01-02 18:00 · **modelo** — Estranhei o diff vazio desses dois arquivos de teste contra a `main`, já que o `close` acusou verificações a menos; confiro antes de fechar.
- 2027-01-02 18:03 · **contrato** — entrou "entrega producao-3c: every 3C scene opens from a shared link on production after the merge | manual: BASE_URL=https://relativityplayground.com npx playwright test starflight general-relativity --grep url"
- 2027-01-02 18:03 · **descoberta** — o docs-gate exige SPEC fechada no PR, e producao-3c só se prova depois do merge. O dono autorizou adiar; o PR #62 foi mesclado antes do fechamento, a prova foi feita e o item voltou ao contrato
