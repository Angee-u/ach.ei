import { exigirLogin } from '#lib/server/auth.js';
import { listarNotificacoes, marcarLidas } from '#lib/server/notificacoes.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const usuario = exigirLogin(locals.usuario, url);
	// busca primeiro, para as novas ainda aparecerem destacadas nesta visita
	const notificacoes = await listarNotificacoes(usuario.id);
	await marcarLidas(usuario.id);
	return { notificacoes };
};
