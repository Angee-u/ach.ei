import { error } from '@sveltejs/kit';
import { exigirLogin, type Usuario } from '#lib/server/auth.js';
import { buscarItem, excluirItem, lerId } from '#lib/server/itens.js';
import { descartarDenuncias, denunciasPendentes, listarAuditoria, registrar } from '#lib/server/moderacao.js';
import { notificar } from '#lib/server/notificacoes.js';
import type { Actions, PageServerLoad } from './$types';

function exigirAdmin(usuario: Usuario) {
	if (usuario.papel !== 'admin') error(403, 'Área só para a moderação.');
}

export const load: PageServerLoad = async ({ locals, url }) => {
	exigirAdmin(exigirLogin(locals.usuario, url));
	const [denuncias, auditoria] = await Promise.all([denunciasPendentes(), listarAuditoria()]);
	return { denuncias, auditoria };
};

export const actions = {
	remover: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		exigirAdmin(usuario);
		const id = lerId(String((await request.formData()).get('item')));
		const item = id ? await buscarItem(id) : undefined;
		if (!item) return;

		await excluirItem(item.id);
		await registrar(usuario.id, 'item_removido_moderacao', item.id, item.nome);
		await notificar(item.usuarioId, `Seu aviso "${item.nome}" foi removido pela moderação`, '/meus-registros', url.origin);
	},

	descartar: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		exigirAdmin(usuario);
		const id = lerId(String((await request.formData()).get('item')));
		if (!id) return;

		await descartarDenuncias(id);
		await registrar(usuario.id, 'denuncia_descartada', id);
	}
} satisfies Actions;
