import { error, fail } from '@sveltejs/kit';
import { exigirLogin, type Usuario } from '#lib/server/auth.js';
import { contatosEnviados, contatosRecebidos, responderContato } from '#lib/server/contatos.js';
import { buscarItem, lerId, meusItens, mudarStatus, renovarItem } from '#lib/server/itens.js';
import { registrar } from '#lib/server/moderacao.js';
import { notificar } from '#lib/server/notificacoes.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const usuario = exigirLogin(locals.usuario, url);
	const [itens, recebidos, enviados] = await Promise.all([
		meusItens(usuario.id),
		contatosRecebidos(usuario.id),
		contatosEnviados(usuario.id)
	]);
	return { itens, recebidos, enviados };
};

// lê o campo "id" do formulário e confere se o item é do usuário
async function meuItem(dados: FormData, usuario: Usuario) {
	const id = lerId(String(dados.get('id')));
	const item = id ? await buscarItem(id) : undefined;
	if (!item || item.usuarioId !== usuario.id) error(404, 'Aviso não encontrado.');
	return item;
}

async function responder(dados: FormData, usuario: Usuario, aceito: boolean, origem: string) {
	const id = lerId(String(dados.get('contato')));
	const contato = id ? await responderContato(id, usuario.id, aceito) : undefined;
	if (!contato) return fail(400, { erro: 'Esse pedido não existe ou já foi respondido.' });

	await registrar(usuario.id, aceito ? 'contato_aceito' : 'contato_recusado', contato.itemId);
	await notificar(
		contato.usuarioId,
		aceito
			? `Seu pedido sobre "${contato.item}" foi aceito. O e-mail está em Meus registros`
			: `Seu pedido sobre "${contato.item}" foi recusado`,
		'/meus-registros',
		origem
	);
}

export const actions = {
	devolvido: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const item = await meuItem(await request.formData(), usuario);
		await mudarStatus(item.id, 'devolvido');
		await registrar(usuario.id, 'item_devolvido', item.id);
	},

	reabrir: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const item = await meuItem(await request.formData(), usuario);
		await mudarStatus(item.id, 'aberto');
		await renovarItem(item.id);
		await registrar(usuario.id, 'item_reaberto', item.id);
	},

	renovar: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const item = await meuItem(await request.formData(), usuario);
		await renovarItem(item.id);
	},

	aceitar: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		return responder(await request.formData(), usuario, true, url.origin);
	},

	recusar: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		return responder(await request.formData(), usuario, false, url.origin);
	}
} satisfies Actions;
