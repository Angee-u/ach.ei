# Contexto do projeto Ach.ei (para usar com IA)

> Bruno: cole este documento inteiro no começo da conversa com a IA (ou deixe na raiz do projeto, se usar uma IA que lê os arquivos) e depois diga a tarefa, por exemplo: "Faça a tarefa 1 da lista de prioridades". Rode `npm run check` antes de cada commit e faça os commits com a sua conta.

---

## O que é o projeto

Ach.ei é um mural de achados e perdidos do campus, feito para a disciplina de Projeto Web. Quem perdeu ou encontrou um objeto publica um aviso. O sistema procura avisos parecidos (perdido x encontrado), avisa quem cadastrou alertas e põe as pessoas em contato.

O backend está pronto e testado. **A sua tarefa é só a interface: visual, layout, responsividade, acessibilidade e experiência de uso.** Não mude regras de negócio nem código de servidor.

## Stack

- SvelteKit 3 com Svelte 5.57 e TypeScript. Use a sintaxe de runes do Svelte 5: `$props()`, `$state()`, `$derived()`, `{@render children()}`, `onclick={...}`. Não use a sintaxe do Svelte 4 (`export let`, `$:`, `on:click`).
- CSS puro: global em `src/routes/app.css` e `<style>` dentro de cada componente `.svelte`. Sem Tailwind nem biblioteca de componentes.
- PostgreSQL no servidor (não precisa mexer).
- Imports internos usam o alias `#lib/...` (ex.: `import { categorias } from '#lib/avisos.js'`).

## Como rodar

```bash
npm install
cp .env.example .env      # ajuste o DATABASE_URL se precisar
docker compose up -d      # ou um PostgreSQL instalado, com usuário e banco "achei"
npm run db:reset          # cria as tabelas e os dados de exemplo
npm run dev
```

Contas de teste (senha `achei123` em todas):
- `ana@achei.local`: tem itens encontrados, incluindo um item sensível (carteira).
- `carlos@achei.local`: tem itens perdidos.
- `admin@achei.local`: acessa a moderação em `/admin`.

## Identidade visual atual

Estilo "universitário contemporâneo": azul intenso, detalhe em verde-lima, títulos grandes e condensados.

Variáveis em `:root` (`src/routes/app.css`):

| Variável | Valor | Uso |
| --- | --- | --- |
| `--fundo` | `#f0f2f9` | Fundo da página |
| `--papel` | `#fff` | Cartões e formulários |
| `--texto` | `#151b36` | Texto principal |
| `--suave` | `#4b5370` | Texto secundário |
| `--azul` | `#2337c6` | Cor principal, botões, links |
| `--azul-escuro` | `#19289a` | Hover |
| `--lima` | `#deff67` | Destaque |
| `--borda` | `#d7dcee` | Bordas |
| `--fonte-titulo` | Barlow Condensed (bold, arquivo em `/static`) | Títulos |

Atenção: o `font-family` do corpo cita "Instrument Sans", mas essa fonte não está no projeto, então o navegador usa Segoe UI. Para usar a Instrument Sans de verdade, coloque o arquivo da fonte em `/static` e declare com `@font-face`, como já é feito com a Barlow Condensed. Google Fonts por link externo não funciona (veja as regras abaixo).

Classes globais que já existem e podem ser reaproveitadas ou redesenhadas:
`.largura` (container), `.titulo-pagina`, `.introducao`, `.botao`, `.botao-secundario`, `.botao-perigo`, `.cartao`, `.etiqueta` (`.perdido`, `.neutra`), `.feedback` (`.erro`), `.registro` + `.orientacao` + `.ficha` (layout de formulário em duas colunas), `.formulario`, `.campo`, `.ajuda`, `.mensagem-erro`, `.rodape-ficha`.

## Páginas

| Rota | Arquivo | O que mostra |
| --- | --- | --- |
| `/` | `src/routes/+page.svelte` | Página inicial |
| `/mural` | `src/routes/mural/+page.svelte` | Lista de avisos com busca, filtros (situação, categoria, local, abertos/devolvidos) e paginação |
| `/mural/[id]` | `src/routes/mural/[id]/+page.svelte` | Detalhe do item, foto, formulário "É seu? / Pedir contato", denúncia e itens parecidos |
| `/mural/[id]/editar` | `src/routes/mural/[id]/editar/+page.svelte` | Edição e exclusão (só o autor ou o admin) |
| `/registrar` | `src/routes/registrar/+page.svelte` | Publicar item. Depois de publicar, mostra os itens parecidos |
| `/entrar` e `/cadastro` | `src/routes/entrar/`, `src/routes/cadastro/` | Login e criação de conta |
| `/meus-registros` | `src/routes/meus-registros/+page.svelte` | Pedidos de contato recebidos (aceitar/recusar), avisos do usuário (devolvido, renovar, editar) e pedidos enviados |
| `/alertas` | `src/routes/alertas/+page.svelte` | Cadastrar e excluir palavras de alerta |
| `/notificacoes` | `src/routes/notificacoes/+page.svelte` | Lista de notificações (as novas ficam destacadas) |
| `/estatisticas` | `src/routes/estatisticas/+page.svelte` | Números do mural, locais e categorias |
| `/admin` | `src/routes/admin/+page.svelte` | Denúncias pendentes e tabela de auditoria |

Componentes compartilhados:
- `src/routes/+layout.svelte`: cabeçalho, menu (muda quando a pessoa está logada; o admin vê "Moderação"), contador de notificações e rodapé.
- `src/lib/components/FormularioAviso.svelte`: formulário de item, usado em `/registrar` e na edição. A opção "item sensível" e a pergunta só aparecem quando a situação é "Encontrei".
- `src/lib/components/ListaParecidos.svelte`: caixa de "Talvez seja um destes".

Conceitos que aparecem na tela:
- **Situação:** perdido ou encontrado.
- **Status:** aberto ou devolvido. O aviso também pode estar **vencido** (passou de 60 dias e saiu do mural, mas o dono pode renovar).
- **Item sensível:** documento, cartão, celular. A foto fica escondida para os outros, e quem pede contato responde uma pergunta que só o dono sabe.
- **Pedido de contato:** pendente, aceito ou recusado. Só depois de aceito as duas pessoas veem o e-mail uma da outra.

## Regras (importante)

1. **Não edite** `+page.server.ts`, `+layout.server.ts`, `+server.ts`, `hooks.server.ts`, nada em `src/lib/server/`, `db/`, `scripts/` nem `vite.config.ts`. Se precisar de algum dado novo na tela, pare e avise o Angelo.
2. **Formulários:** mantenha `method="POST"`, o `action` (ex.: `action="?/contato"`), o `enctype` e, principalmente, os atributos `name` de todos os campos e os `<input type="hidden">`. O servidor depende desses nomes. Pode mudar o visual, a ordem e os textos à vontade.
3. **Sem estilo inline.** O site tem Content-Security-Policy e o navegador bloqueia `style="..."` e a diretiva `style:` do Svelte. Use classes e `<style>` no componente. Para variar uma cor por item, use classes (ex.: `class:perdido={...}`).
4. **Nada de recurso externo:** fontes, imagens, ícones e scripts precisam estar em `/static` ou no código. CDN e Google Fonts por link são bloqueados. Ícones: use SVG direto no componente.
5. **Não remova** a classe `.raiz` do `app.css`. Ela substitui o `style="display: contents"` do `src/app.html`.
6. Os formulários funcionam sem JavaScript (a exceção é a opção "item sensível", que aparece via JS). Pode adicionar `use:enhance` (de `$app/forms`) para melhorar, mas continuando a funcionar sem JS.
7. Textos da interface em português do Brasil.
8. Antes de terminar: `npm run check` sem erros e conferir a página no celular (largura de 375 px) e no computador.

## Prioridades

1. **Página do item (`/mural/[id]`):** é a mais importante. Foto grande, informações organizadas e o bloco "É seu? / Pedir contato" bem visível. Dar destaque aos itens parecidos, que são o diferencial do sistema.
2. **Menu no celular:** logado, o menu tem de 6 a 7 links. Transformar em menu recolhível (botão hambúrguer acessível, com `aria-expanded`). O contador de notificações pode virar um sino com um número.
3. **Filtros do mural no celular:** hoje são 5 campos lado a lado. Fazer um botão "Filtros" que abre um painel e mostrar os filtros ativos como etiquetas removíveis.
4. **Cores de status:** perdido, encontrado, devolvido, vencido e sensível usam quase a mesma `.etiqueta`. Definir uma cor clara para cada um, com contraste AA.
5. **Meus registros:** destacar os pedidos pendentes no topo e separar os avisos em abertos, vencidos e devolvidos (abas ou seções). Botão para copiar o e-mail depois que o contato é aceito.
6. **Formulário de item:** prévia da foto escolhida, contador de caracteres na descrição (10 a 240) e uma explicação melhor de "item sensível", com um exemplo de pergunta boa e de pergunta ruim.
7. **Estados vazios:** "Nenhum aviso", "Ninguém pediu contato ainda" e outros estão só em texto. Adicionar ilustração simples ou um botão de ação.
8. **Estatísticas:** trocar os números simples por gráficos de barras em CSS/SVG (sem biblioteca externa).
9. **Página inicial:** mostrar os últimos itens encontrados e um atalho para criar alerta.
10. **Acessibilidade:** contraste (principalmente `--suave`), foco visível, navegação por teclado no menu e nos filtros. A tabela de auditoria em `/admin` precisa de rolagem horizontal no celular.

Extras, se sobrar tempo:
- PWA: `manifest.webmanifest` e ícones em `/static`. O campo de foto pode abrir a câmera com `capture="environment"`.
- Comprimir a foto no navegador antes do envio (canvas), mantendo o mesmo `name="foto"`.
