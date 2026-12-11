import { fail } from '@sveltejs/kit';
import { avisarInteressados } from '#lib/server/alertas.js';
import { exigirLogin } from '#lib/server/auth.js';
import { buscarItem, criarItem, itensParecidos, listarLocais } from '#lib/server/itens.js';
import { passouDoLimite } from '#lib/server/limite.js';
import { registrar } from '#lib/server/moderacao.js';
import { validarItem } from '#lib/server/validacao.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	exigirLogin(locals.usuario, url);
	return { locais: await listarLocais() };
};

export const actions = {
	default: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const { valores, erros, foto, temErro, item } = await validarItem(await request.formData());

		if (temErro) {
			return fail(400, { erros, valores, reanexarFoto: Boolean(foto), limite: false });
		}
		if (passouDoLimite(`publicar:${usuario.id}`, 10, 60)) {
			return fail(429, { erros, valores, reanexarFoto: false, limite: true });
		}

		const id = await criarItem(usuario.id, item, foto);
		await registrar(usuario.id, 'item_criado', id, item.nome);

		const criado = await buscarItem(id);
		await avisarInteressados(criado, url.origin);

		return { publicado: item.nome, id, parecidos: await itensParecidos(criado) };
	}
} satisfies Actions;
