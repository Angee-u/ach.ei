import { db } from './db.js';
import { enviarEmail } from './email.js';

export type Notificacao = {
	id: number;
	texto: string;
	link: string;
	lida: boolean;
	criadoEm: Date;
};

// grava a notificação no site e manda o mesmo aviso por e-mail
// origem: o endereço do site (url.origin), para o link do e-mail funcionar
export async function notificar(usuarioId: number, texto: string, link: string, origem: string) {
	const { rows } = await db.query<{ email: string }>(
		`INSERT INTO notificacoes (usuario_id, texto, link) VALUES ($1, $2, $3)
		 RETURNING (SELECT email FROM usuarios WHERE id = $1)`,
		[usuarioId, texto.slice(0, 200), link]
	);
	enviarEmail(rows[0].email, `Ach.ei: ${texto}`, `${texto}\n\nVeja em: ${origem}${link}`);
}

export async function listarNotificacoes(usuarioId: number) {
	const { rows } = await db.query<Notificacao>(
		`SELECT id, texto, link, lida, criado_em AS "criadoEm" FROM notificacoes
		 WHERE usuario_id = $1 ORDER BY criado_em DESC LIMIT 50`,
		[usuarioId]
	);
	return rows;
}

export async function contarNaoLidas(usuarioId: number) {
	const { rows } = await db.query<{ total: number }>(
		'SELECT count(*)::int AS total FROM notificacoes WHERE usuario_id = $1 AND NOT lida',
		[usuarioId]
	);
	return rows[0].total;
}

export async function marcarLidas(usuarioId: number) {
	await db.query('UPDATE notificacoes SET lida = true WHERE usuario_id = $1 AND NOT lida', [usuarioId]);
}
