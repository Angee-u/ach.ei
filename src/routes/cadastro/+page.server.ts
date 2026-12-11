import { fail, redirect } from '@sveltejs/kit';
import { caminhoSeguro, criarSessao } from '#lib/server/auth.js';
import { db } from '#lib/server/db.js';
import { passouDoLimite } from '#lib/server/limite.js';
import { gerarHash } from '#lib/server/senha.js';
import { lerCampo, tamanhoValido } from '#lib/server/validacao.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (locals.usuario) redirect(303, '/mural');
};

export const actions = {
	default: async ({ request, cookies, url, getClientAddress }) => {
		const dados = await request.formData();
		const nome = lerCampo(dados, 'nome');
		const email = lerCampo(dados, 'email').toLowerCase();
		const senha = dados.get('senha');
		const senhaTexto = typeof senha === 'string' ? senha : '';

		const erros = {
			nome: tamanhoValido(nome, { min: 3, max: 80 }) ? '' : 'Use de 3 a 80 caracteres no nome.',
			email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120 ? '' : 'Digite um e-mail válido.',
			senha:
				senhaTexto.length >= 8 && senhaTexto.length <= 128 ? '' : 'A senha precisa ter de 8 a 128 caracteres.'
		};
		if (erros.nome || erros.email || erros.senha) {
			return fail(400, { nome, email, erros });
		}

		// evita criação de contas em massa: 5 por hora por IP
		if (passouDoLimite(`cadastro:${getClientAddress()}`, 5, 60)) {
			return fail(429, { nome, email, erros: { ...erros, email: 'Muitos cadastros seguidos. Tente mais tarde.' } });
		}

		const { rows } = await db.query<{ id: number }>(
			`INSERT INTO usuarios (nome, email, senha_hash) VALUES ($1, $2, $3)
			 ON CONFLICT (email) DO NOTHING RETURNING id`,
			[nome, email, await gerarHash(senhaTexto)]
		);
		if (!rows[0]) {
			return fail(400, { nome, email, erros: { ...erros, email: 'Já existe uma conta com esse e-mail.' } });
		}

		await criarSessao(cookies, rows[0].id);
		redirect(303, caminhoSeguro(url.searchParams.get('volta')));
	}
} satisfies Actions;
