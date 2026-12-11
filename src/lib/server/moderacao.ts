import { db } from './db.js';

export type Acao =
	| 'item_criado'
	| 'item_editado'
	| 'item_excluido'
	| 'item_devolvido'
	| 'item_reaberto'
	| 'contato_aceito'
	| 'contato_recusado'
	| 'denuncia_descartada'
	| 'item_removido_moderacao';

// log de auditoria: quem fez o quê e quando
export async function registrar(usuarioId: number, acao: Acao, itemId: number, detalhe = '') {
	await db.query(
		'INSERT INTO auditoria (usuario_id, acao, item_id, detalhe) VALUES ($1, $2, $3, $4)',
		[usuarioId, acao, itemId, detalhe.slice(0, 200)]
	);
}

export async function listarAuditoria() {
	const { rows } = await db.query<{
		id: number;
		usuario: string | null;
		acao: Acao;
		itemId: number;
		detalhe: string;
		criadoEm: Date;
	}>(
		`SELECT a.id, u.email AS usuario, a.acao, a.item_id AS "itemId", a.detalhe, a.criado_em AS "criadoEm"
		 FROM auditoria a LEFT JOIN usuarios u ON u.id = a.usuario_id
		 ORDER BY a.criado_em DESC LIMIT 100`
	);
	return rows;
}

export async function denunciar(itemId: number, usuarioId: number, motivo: string) {
	const { rowCount } = await db.query(
		`INSERT INTO denuncias (item_id, usuario_id, motivo) VALUES ($1, $2, $3)
		 ON CONFLICT (item_id, usuario_id) DO NOTHING`,
		[itemId, usuarioId, motivo]
	);
	return rowCount === 1;
}

// denúncias abertas agrupadas por item, as mais denunciadas primeiro
export async function denunciasPendentes() {
	const { rows } = await db.query<{
		itemId: number;
		item: string;
		autor: string;
		total: number;
		motivos: string[];
	}>(
		`SELECT d.item_id AS "itemId", i.nome AS item, u.email AS autor,
			count(*)::int AS total, array_agg(d.motivo ORDER BY d.criado_em) AS motivos
		 FROM denuncias d JOIN itens i ON i.id = d.item_id JOIN usuarios u ON u.id = i.usuario_id
		 WHERE NOT d.resolvida
		 GROUP BY d.item_id, i.nome, u.email
		 ORDER BY total DESC, min(d.criado_em)`
	);
	return rows;
}

export async function descartarDenuncias(itemId: number) {
	await db.query('UPDATE denuncias SET resolvida = true WHERE item_id = $1', [itemId]);
}
