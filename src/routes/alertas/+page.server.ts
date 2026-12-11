import { fail } from '@sveltejs/kit';
import { criarAlerta, excluirAlerta, listarAlertas, maximoAlertas } from '#lib/server/alertas.js';
import { exigirLogin } from '#lib/server/auth.js';
import { lerId } from '#lib/server/itens.js';
import { lerCampo } from '#lib/server/validacao.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const usuario = exigirLogin(locals.usuario, url);
	return { alertas: await listarAlertas(usuario.id), maximo: maximoAlertas };
};

export const actions = {
	criar: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const termo = lerCampo(await request.formData(), 'termo').toLowerCase().replace(/\s+/g, ' ');

		// só letras, números, espaço e hífen: o termo vai dentro de um LIKE
		if (!/^[\p{L}\p{N} -]{3,40}$/u.test(termo)) {
			return fail(400, { termo, erro: 'Use de 3 a 40 letras ou números.' });
		}
		if ((await listarAlertas(usuario.id)).length >= maximoAlertas) {
			return fail(400, { termo, erro: `Você pode ter até ${maximoAlertas} alertas.` });
		}
		if (!(await criarAlerta(usuario.id, termo))) {
			return fail(400, { termo, erro: 'Você já tem esse alerta.' });
		}
		return { criado: termo };
	},

	excluir: async ({ request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const id = lerId(String((await request.formData()).get('id')));
		if (id) await excluirAlerta(usuario.id, id);
	}
} satisfies Actions;
