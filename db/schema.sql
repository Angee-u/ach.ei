-- Estrutura completa do banco. Mudou alguma coisa aqui? Rode npm run db:reset.

-- trigramas: busca por semelhança (itens parecidos e alertas)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
-- busca sem acento: "relogio" acha "relógio"
CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE TABLE IF NOT EXISTS usuarios (
	id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	nome       VARCHAR(80) NOT NULL CHECK (char_length(nome) >= 3),
	email      VARCHAR(120) NOT NULL UNIQUE,
	senha_hash TEXT NOT NULL,
	papel      TEXT NOT NULL DEFAULT 'usuario' CHECK (papel IN ('usuario', 'admin')),
	criado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- o id é o hash do token que fica no cookie, nunca o token em si
CREATE TABLE IF NOT EXISTS sessoes (
	id         TEXT PRIMARY KEY,
	usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	expira_em  TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS locais (
	id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	nome VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS itens (
	id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	usuario_id    INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	tipo          TEXT NOT NULL CHECK (tipo IN ('perdido', 'encontrado')),
	categoria     TEXT NOT NULL CHECK (categoria IN
		('documentos', 'eletronicos', 'chaves', 'roupas', 'material', 'garrafas', 'acessorios', 'outros')),
	nome          VARCHAR(60) NOT NULL CHECK (char_length(nome) >= 3),
	local_id      INTEGER NOT NULL REFERENCES locais (id),
	local_detalhe VARCHAR(80) NOT NULL DEFAULT '',
	descricao     VARCHAR(240) NOT NULL CHECK (char_length(descricao) >= 10),
	foto          BYTEA,
	foto_tipo     TEXT CHECK (foto_tipo IN ('image/jpeg', 'image/png', 'image/webp')),
	-- item sensível: a foto fica escondida e quem pedir contato responde a pergunta
	sensivel      BOOLEAN NOT NULL DEFAULT false,
	pergunta      VARCHAR(120),
	status        TEXT NOT NULL DEFAULT 'aberto' CHECK (status IN ('aberto', 'devolvido')),
	expira_em     TIMESTAMPTZ NOT NULL DEFAULT now() + interval '60 days',
	devolvido_em  TIMESTAMPTZ,
	criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
	atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
	CHECK ((foto IS NULL) = (foto_tipo IS NULL)),
	CHECK (NOT sensivel OR pergunta IS NOT NULL)
);

-- "É meu" / "Achei o seu": pedido de contato de outro usuário
CREATE TABLE IF NOT EXISTS contatos (
	id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	item_id    INTEGER NOT NULL REFERENCES itens (id) ON DELETE CASCADE,
	usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	mensagem   VARCHAR(300) NOT NULL CHECK (char_length(mensagem) >= 10),
	resposta   VARCHAR(120),
	status     TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aceito', 'recusado')),
	criado_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
	UNIQUE (item_id, usuario_id)
);

CREATE TABLE IF NOT EXISTS alertas (
	id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	termo      VARCHAR(40) NOT NULL CHECK (char_length(termo) >= 3),
	criado_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
	UNIQUE (usuario_id, termo)
);

CREATE TABLE IF NOT EXISTS notificacoes (
	id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	texto      VARCHAR(200) NOT NULL,
	link       VARCHAR(200) NOT NULL,
	lida       BOOLEAN NOT NULL DEFAULT false,
	criado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS denuncias (
	id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	item_id    INTEGER NOT NULL REFERENCES itens (id) ON DELETE CASCADE,
	usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
	motivo     VARCHAR(200) NOT NULL CHECK (char_length(motivo) >= 5),
	resolvida  BOOLEAN NOT NULL DEFAULT false,
	criado_em  TIMESTAMPTZ NOT NULL DEFAULT now(),
	UNIQUE (item_id, usuario_id)
);

-- item_id sem chave estrangeira de propósito: o registro fica mesmo depois do item ser excluído
CREATE TABLE IF NOT EXISTS auditoria (
	id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	usuario_id INTEGER REFERENCES usuarios (id) ON DELETE SET NULL,
	acao       TEXT NOT NULL,
	item_id    INTEGER,
	detalhe    VARCHAR(200) NOT NULL DEFAULT '',
	criado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- troque pelos locais reais do campus
INSERT INTO locais (nome) VALUES
	('Biblioteca'), ('Cantina'), ('Bloco A'), ('Bloco B'), ('Laboratórios'),
	('Auditório'), ('Ginásio'), ('Estacionamento'), ('Secretaria'), ('Outro')
ON CONFLICT (nome) DO NOTHING;
