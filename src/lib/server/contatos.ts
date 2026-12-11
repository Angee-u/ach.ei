import { db } from './db.js';

export type Contato = {
	id: number;
	itemId: number;
	item: string;
	pergunta: string | null;
	mensagem: string;
	resposta: string | null;
	status: 'pendente' | 'aceito' | 'recusado';
	criadoEm: Date;
	// nome e e-mail da outra pessoa. O e-mail só vem depois que o pedido é aceito
	pessoa: string;
	email: string | null;
};

export async function criarContato(
	itemId: number,
	usuarioId: number,
	mensagem: string,
	resposta: string | null
) {
	const { rowCount } = await db.query(
		`INSERT INTO contatos (item_id, usuario_id, mensagem, resposta) VALUES ($1, $2, $3, $4)
		 ON CONFLICT (item_id, usuario_id) DO NOTHING`,
		[itemId, usuarioId, mensagem, resposta]
	);
	return rowCount === 1;
}

export async function jaPediuContato(itemId: number, usuarioId: number) {
	const { rows } = await db.query<{ status: Contato['status'] }>(
		'SELECT status FROM contatos WHERE item_id = $1 AND usuario_id = $2',
		[itemId, usuarioId]
	);
	return rows[0]?.status;
}

// pedidos que chegaram nos itens do usuário
export async function contatosRecebidos(donoId: number) {
	const { rows } = await db.query<Contato>(
		`SELECT c.id, c.item_id AS "itemId", i.nome AS item, i.pergunta, c.mensagem, c.resposta,
			c.status, c.criado_em AS "criadoEm", u.nome AS pessoa,
			CASE WHEN c.status = 'aceito' THEN u.email END AS email
		 FROM contatos c JOIN itens i ON i.id = c.item_id JOIN usuarios u ON u.id = c.usuario_id
		 WHERE i.usuario_id = $1 ORDER BY c.status = 'pendente' DESC, c.criado_em DESC`,
		[donoId]
	);
	return rows;
}

// pedidos que o usuário mandou para itens de outras pessoas
export async function contatosEnviados(usuarioId: number) {
	const { rows } = await db.query<Contato>(
		`SELECT c.id, c.item_id AS "itemId", i.nome AS item, i.pergunta, c.mensagem, c.resposta,
			c.status, c.criado_em AS "criadoEm", u.nome AS pessoa,
			CASE WHEN c.status = 'aceito' THEN u.email END AS email
		 FROM contatos c JOIN itens i ON i.id = c.item_id JOIN usuarios u ON u.id = i.usuario_id
		 WHERE c.usuario_id = $1 ORDER BY c.criado_em DESC`,
		[usuarioId]
	);
	return rows;
}

// aceita ou recusa um pedido. Só funciona se o item for do donoId
export async function responderContato(id: number, donoId: number, aceito: boolean) {
	const { rows } = await db.query<{ usuarioId: number; itemId: number; item: string }>(
		`UPDATE contatos c SET status = $3
		 FROM itens i
		 WHERE c.id = $1 AND i.id = c.item_id AND i.usuario_id = $2 AND c.status = 'pendente'
		 RETURNING c.usuario_id AS "usuarioId", c.item_id AS "itemId", i.nome AS item`,
		[id, donoId, aceito ? 'aceito' : 'recusado']
	);
	return rows[0];
}
