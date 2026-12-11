import { createHash, randomBytes } from 'node:crypto';
import { redirect, type Cookies } from '@sveltejs/kit';
import { db } from './db.js';

export type Usuario = {
	id: number;
	nome: string;
	email: string;
	papel: 'usuario' | 'admin';
};

export const cookieSessao = 'sessao';
const diasSessao = 30;

// no banco fica só o sha256 do token. Se o banco vazar, os tokens não servem pra nada
function hashToken(token: string) {
	return createHash('sha256').update(token).digest('hex');
}

export async function criarSessao(cookies: Cookies, usuarioId: number) {
	const token = randomBytes(32).toString('base64url');
	await db.query(
		`INSERT INTO sessoes (id, usuario_id, expira_em) VALUES ($1, $2, now() + interval '${diasSessao} days')`,
		[hashToken(token), usuarioId]
	);
	cookies.set(cookieSessao, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: diasSessao * 24 * 60 * 60
	});
}

export async function lerSessao(cookies: Cookies): Promise<Usuario | null> {
	const token = cookies.get(cookieSessao);
	if (!token) return null;

	const { rows } = await db.query<Usuario & { expiraEm: Date }>(
		`SELECT u.id, u.nome, u.email, u.papel, s.expira_em AS "expiraEm"
		 FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
		 WHERE s.id = $1 AND s.expira_em > now()`,
		[hashToken(token)]
	);
	const sessao = rows[0];
	if (!sessao) {
		cookies.delete(cookieSessao, { path: '/' });
		return null;
	}

	// quem usa o site continua logado: renova quando falta menos da metade do prazo
	const metade = (diasSessao / 2) * 24 * 60 * 60 * 1000;
	if (sessao.expiraEm.getTime() - Date.now() < metade) {
		await db.query(`UPDATE sessoes SET expira_em = now() + interval '${diasSessao} days' WHERE id = $1`, [
			hashToken(token)
		]);
		cookies.set(cookieSessao, token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: diasSessao * 24 * 60 * 60
		});
	}

	const { expiraEm, ...usuario } = sessao;
	return usuario;
}

export async function encerrarSessao(cookies: Cookies) {
	const token = cookies.get(cookieSessao);
	if (token) {
		await db.query('DELETE FROM sessoes WHERE id = $1', [hashToken(token)]);
	}
	cookies.delete(cookieSessao, { path: '/' });
}

// manda para o login e volta para a página depois
export function exigirLogin(usuario: Usuario | null, url: URL): Usuario {
	if (!usuario) {
		redirect(303, `/entrar?volta=${encodeURIComponent(url.pathname + url.search)}`);
	}
	return usuario;
}

// só aceita caminhos do próprio site, para ?volta= não virar um redirecionamento para fora
export function caminhoSeguro(volta: string | null) {
	if (!volta || !volta.startsWith('/') || volta.startsWith('//') || volta.includes('\\')) {
		return '/mural';
	}
	return volta;
}
