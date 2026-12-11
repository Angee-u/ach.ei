import { contarNaoLidas } from '#lib/server/notificacoes.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const usuario = locals.usuario;
	return {
		usuario: usuario && { id: usuario.id, nome: usuario.nome, papel: usuario.papel },
		naoLidas: usuario ? await contarNaoLidas(usuario.id) : 0
	};
};
