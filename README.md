# Ach.ei

Mural de achados e perdidos do campus, feito com SvelteKit, TypeScript e PostgreSQL. Quem perdeu ou encontrou algo publica um aviso. O sistema procura avisos parecidos, avisa quem cadastrou alertas e põe as duas pessoas em contato sem expor o e-mail antes da hora.

## Integrantes

- Angelo
- Bruno

## Como rodar

Precisa de Node.js 24, npm e PostgreSQL 13 ou mais novo.

1. Suba o banco. Com Docker, basta `docker compose up -d`. Se o PostgreSQL estiver instalado no computador:

   ```sql
   CREATE USER achei WITH PASSWORD 'achei';
   CREATE DATABASE achei OWNER achei;
   ```

2. Copie o `.env.example` para `.env` e ajuste o `DATABASE_URL` se precisar. O `SMTP_URL` é opcional: sem ele, os e-mails aparecem no terminal.

3. Instale, crie as tabelas e rode:

   ```bash
   npm ci
   npm run db:init
   npm run dev
   ```

Com o banco vazio, o `db:init` cria contas de demonstração (`ana@achei.local`, `carlos@achei.local` e `admin@achei.local`, todas com a senha `achei123`) e alguns itens. Rodar de novo não apaga nada. Para começar do zero, use `npm run db:reset`. Para tornar uma conta administradora: `npm run db:admin -- email@exemplo.com`.

Para conferir tipagem e build: `npm run check` e `npm run build`.

## Funcionalidades

- Cadastro, login e logout com sessão no banco e senha com hash scrypt.
- Mural com busca (ignora acentos), filtros por situação, categoria e local, e paginação.
- Cadastro de item com categoria, local, ponto de referência e foto. A foto é gerada de novo no servidor, o que apaga o EXIF e a localização GPS.
- Itens parecidos: ao publicar, o sistema procura no tipo oposto (perdido x encontrado) usando a semelhança de texto do `pg_trgm`.
- Alertas por palavra, com notificação no site e por e-mail.
- Pedido de contato: o e-mail das duas pessoas só aparece depois que o autor aceita.
- Item sensível: a foto fica escondida e quem pede contato responde uma pergunta que só o dono sabe.
- Meus registros: editar, excluir, marcar como devolvido, reabrir, renovar e responder pedidos.
- Avisos vencem em 60 dias e saem do mural.
- Denúncias: com 3, o aviso sai do mural até a moderação analisar.
- Moderação (`/admin`) com log de auditoria.
- Estatísticas públicas.
- Limite de tentativas, Content-Security-Policy e cabeçalhos de segurança.

## Rotas

| Rota | Acesso | O que faz |
| --- | --- | --- |
| `/` | todos | Página inicial |
| `/mural` | todos | Lista com busca e filtros |
| `/mural/[id]` | todos | Detalhe do item, itens parecidos, pedir contato e denunciar |
| `/mural/[id]/foto` | todos (item sensível: só o autor e o admin) | Foto do item |
| `/estatisticas` | todos | Números do mural |
| `/entrar`, `/cadastro` | visitantes | Login e criação de conta |
| `/registrar` | logado | Publica um item |
| `/meus-registros` | logado | Avisos do usuário e pedidos de contato |
| `/alertas` | logado | Cria e apaga alertas |
| `/notificacoes` | logado | Notificações do usuário |
| `/mural/[id]/editar` | autor ou admin | Edita ou exclui o item |
| `/admin` | admin | Denúncias e auditoria |
| `/sair` | logado (POST) | Encerra a sessão |

## Banco em nuvem (Supabase)

O projeto usa PostgreSQL e funciona com qualquer banco na nuvem. A conexão é feita só no servidor, pela variável `DATABASE_URL` (`src/lib/server/db.ts`), e o `.env` real nunca vai para o GitHub (está no `.gitignore`; só o `.env.example` é versionado).

1. Crie um projeto em [supabase.com](https://supabase.com) e copie a string de conexão em **Connect > Session pooler**.
2. Coloque no `.env`, trocando `[SENHA]` pela senha do banco:

   ```
   DATABASE_URL=postgresql://postgres.xxxx:[SENHA]@aws-0-regiao.pooler.supabase.com:5432/postgres?sslmode=no-verify
   ```

3. Crie as tabelas na nuvem com `npm run db:init`. O schema usa as extensões `unaccent` e `pg_trgm`, que o Supabase já oferece.
4. Rode `npm run dev`. Os avisos criados, editados e excluídos no site aparecem na tabela `itens` do painel do Supabase (**Table Editor**).

## Banco de dados

O schema completo está em [`db/schema.sql`](db/schema.sql).

| Tabela | Guarda |
| --- | --- |
| `usuarios` | Nome, e-mail, hash da senha e papel (`usuario` ou `admin`) |
| `sessoes` | Hash do token da sessão, dono e validade |
| `locais` | Locais fixos do campus |
| `itens` | Avisos: tipo, categoria, nome, local, descrição, foto, sensível e pergunta, status, validade |
| `contatos` | Pedidos de contato (mensagem, resposta à pergunta, status) |
| `alertas` | Termos que cada usuário quer acompanhar |
| `notificacoes` | Avisos mostrados no site |
| `denuncias` | Denúncias de avisos |
| `auditoria` | Quem fez o quê e quando |

As regras são conferidas no servidor e no banco, com `CHECK`, `UNIQUE` e chaves estrangeiras. Todas as consultas usam parâmetros (`$1`, `$2`...), então o texto digitado nunca vira SQL. O código que acessa o banco fica em `src/lib/server` e roda só no servidor.

## Roteiro de demonstração

1. Sem login, abra o mural e busque "termica" (sem acento): aparece a "Garrafa térmica azul".
2. Entre como `carlos@achei.local` e crie um alerta para "fone".
3. Em outra janela anônima, entre como `ana@achei.local` e publique um fone encontrado, com foto. Aparecem itens parecidos, e o Carlos recebe a notificação (o e-mail sai no terminal).
4. Como Carlos, abra a "Carteira marrom" (item sensível): a foto está escondida, e para pedir contato é preciso responder a pergunta.
5. Como Ana, aceite o pedido em Meus registros. Os dois passam a ver o e-mail um do outro.
6. Marque o item como devolvido: ele sai do mural e aparece em "Já devolvidos" e nas estatísticas.
7. Entre como `admin@achei.local` e veja a auditoria em Moderação.
