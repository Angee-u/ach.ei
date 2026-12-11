import { db } from './db.js';
import { itensParecidos, type Item } from './itens.js';
import { notificar } from './notificacoes.js';

export const maximoAlertas = 10;

export async function listarAlertas(usuarioId: number) {
	const { rows } = await db.query<{ id: number; termo: string; criadoEm: Date }>(
		`SELECT id, termo, criado_em AS "criadoEm" FROM alertas WHERE usuario_id = $1 ORDER BY criado_em DESC`,
		[usuarioId]
	);
	return rows;
}

// retorna false se o usuário já tem esse termo
export async function criarAlerta(usuarioId: number, termo: string) {
	const { rowCount } = await db.query(
		'INSERT INTO alertas (usuario_id, termo) VALUES ($1, $2) ON CONFLICT DO NOTHING',
		[usuarioId, termo]
	);
	return rowCount === 1;
}

export async function excluirAlerta(usuarioId: number, id: number) {
	await db.query('DELETE FROM alertas WHERE id = $1 AND usuario_id = $2', [id, usuarioId]);
}

/**
 * Roda depois que um item é publicado:
 * - se alguém achou algo, avisa quem cadastrou um alerta com termo parecido
 * - e avisa os donos de itens perdidos que parecem ser o mesmo objeto
 */
export async function avisarInteressados(item: Item, origem: string) {
	if (item.tipo !== 'encontrado') return;

	const link = `/mural/${item.id}`;
	const avisados = new Set<number>([item.usuarioId]);

	// o termo aparece no texto, ou é bem parecido com uma palavra dele ("celular" x "celulares")
	const { rows: alertas } = await db.query<{ usuarioId: number; termo: string }>(
		`SELECT DISTINCT ON (usuario_id) usuario_id AS "usuarioId", termo FROM alertas
		 WHERE usuario_id <> $2 AND (
			unaccent($1) ILIKE '%' || unaccent(termo) || '%'
			OR word_similarity(unaccent(termo), unaccent($1)) >= 0.6)`,
		[item.nome + ' ' + item.descricao, item.usuarioId]
	);
	for (const alerta of alertas) {
		avisados.add(alerta.usuarioId);
		await notificar(alerta.usuarioId, `Seu alerta "${alerta.termo}": encontraram "${item.nome}"`, link, origem);
	}

	for (const perdido of await itensParecidos(item, 5)) {
		if (avisados.has(perdido.usuarioId)) continue;
		avisados.add(perdido.usuarioId);
		await notificar(
			perdido.usuarioId,
			`Encontraram um item parecido com "${perdido.nome}": "${item.nome}"`,
			link,
			origem
		);
	}
}
