import { error, fail, redirect } from '@sveltejs/kit';
import { exigirLogin, type Usuario } from '#lib/server/auth.js';
import { atualizarItem, buscarItem, excluirItem, lerId, listarLocais } from '#lib/server/itens.js';
import { registrar } from '#lib/server/moderacao.js';
import { validarItem } from '#lib/server/validacao.js';
import type { Actions, PageServerLoad } from './$types';

// só o autor do aviso e a moderação podem editar ou excluir
async function itemDoUsuario(texto: string, usuario: Usuario) {
	const id = lerId(texto);
	const item = id ? await buscarItem(id) : undefined;
	if (!item) error(404, 'Aviso não encontrado.');
	if (item.usuarioId !== usuario.id && usuario.papel !== 'admin') {
		error(403, 'Você só pode editar os seus avisos.');
	}
	return item;
}

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const usuario = exigirLogin(locals.usuario, url);
	const item = await itemDoUsuario(params.id, usuario);
	return { item: { ...item, localId: String(item.localId), pergunta: item.pergunta ?? '' }, locais: await listarLocais() };
};

export const actions = {
	salvar: async ({ params, request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const atual = await itemDoUsuario(params.id, usuario);
		const dados = await request.formData();
		const { valores, erros, foto, temErro, item } = await validarItem(dados);

		if (temErro) {
			return fail(400, { erros, valores, reanexarFoto: Boolean(foto) });
		}

		// foto nova tem prioridade sobre a caixa "remover"
		const removerFoto = !foto && dados.get('removerFoto') === 'sim';
		await atualizarItem(atual.id, item, removerFoto ? null : foto);
		await registrar(usuario.id, 'item_editado', atual.id, atual.usuarioId === usuario.id ? '' : 'pela moderação');

		redirect(303, `/mural/${atual.id}?editado=1`);
	},

	excluir: async ({ params, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const item = await itemDoUsuario(params.id, usuario);

		await excluirItem(item.id);
		await registrar(usuario.id, 'item_excluido', item.id, item.nome);

		redirect(303, '/meus-registros?excluido=1');
	}
} satisfies Actions;
