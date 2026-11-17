# Ach.ei

Mural de achados e perdidos para a comunidade do campus, desenvolvido com **SvelteKit e TypeScript**. Na Sprint 1, qualquer visitante pode consultar os avisos e registrar um item perdido ou encontrado com nome, local, descrição e uma foto opcional.

## Integrantes

- Angelo
- Bruno

## Como executar

Com Node.js 24 e npm instalados, execute os comandos abaixo na pasta do projeto.

```bash
npm ci
npm run dev
```

Abra o endereço exibido no terminal. Para verificar a tipagem e a compilação, execute os comandos abaixo.

```bash
npm run check
npm run build
```

## Rotas da Sprint 1

| Rota | O que faz |
| --- | --- |
| `/` | Apresenta o Ach.ei e dá acesso ao mural e ao formulário. |
| `/mural` | Lista os avisos com situação, nome, descrição, local e foto, quando houver. |
| `/registrar` | Publica avisos de itens perdidos ou encontrados. |

O cabeçalho, a navegação e o rodapé são compartilhados pelas três páginas em [`+layout.svelte`](src/routes/+layout.svelte).

## Fluxo cliente-servidor

- **GET do mural.** [`mural/+page.server.ts`](src/routes/mural/+page.server.ts) usa `load`, tipada como `PageServerLoad`, para enviar os registros ao cliente. [`mural/+page.svelte`](src/routes/mural/+page.svelte) renderiza a lista com `{#each}`.
- **POST do cadastro.** A Form Action em [`registrar/+page.server.ts`](src/routes/registrar/+page.server.ts) lê os campos com `request.formData()`, valida os dados no servidor e adiciona o aviso à lista em memória. A página recebe o resultado via `ActionData` e mostra a confirmação ou indica os campos que precisam de correção.
- **Foto opcional.** O formulário usa `multipart/form-data` e aceita JPG, PNG ou WebP de até 3 MB. A miniatura do mural abre a foto original pelo endpoint `GET /mural/[id]/foto`.

## Como demonstrar

1. Abra **Mural** e confira os registros de exemplo carregados pelo servidor.
2. Em **Registrar item**, selecione **Encontrei um item** e informe o nome, o local e uma descrição. Se quiser demonstrar o envio de imagem, anexe uma foto nos formatos aceitos.
3. Clique em **Publicar no mural**. Na confirmação, use **Ver item no mural** para abrir a listagem com o novo aviso em destaque.
4. Para demonstrar a validação do servidor, envie uma descrição com dez ou mais espaços. O servidor descarta os espaços das pontas e indica que a descrição precisa ser corrigida.

## Dados em memória e banco planejado

Os registros e as fotos da Sprint 1 ficam em memória no servidor. Ao reiniciar a aplicação, os cadastros feitos durante a execução são descartados e o mural volta aos registros de exemplo.

O banco planejado é **PostgreSQL**. O modelo prevê uma tabela de usuários e outra de avisos com autor, situação, nome, local, descrição, data de criação e uma referência opcional à foto. O escopo final inclui autenticação por sessão, filtros no mural e uma área **Meus registros** para consultar, cadastrar, editar e excluir os próprios avisos, com as operações processadas no servidor.
