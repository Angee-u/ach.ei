import { fail, redirect } from '@sveltejs/kit';
import { caminhoSeguro, criarSessao } from '#lib/server/auth.js';
import { db } from '#lib/server/db.js';
import { limparTentativas, passouDoLimite } from '#lib/server/limite.js';
import { conferirSenha, gerarHash } from '#lib/server/senha.js';
import { lerCampo } from '#lib/server/validacao.js';
import type { Actions, PageServerLoad } from './$types';

// usado quando o e-mail não existe, para a resposta demorar o mesmo tanto
// (senão daria para descobrir quais e-mails têm conta pelo tempo)
const hashFalso = gerarHash('senha-que-ninguem-usa');

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.usuario) redirect(303, caminhoSeguro(url.searchParams.get('volta')));
};

export const actions = {
	default: async ({ request, cookies, url, getClientAddress }) => {
		const dados = await request.formData();
		const email = lerCampo(dados, 'email').toLowerCase();
		const senha = dados.get('senha');

		// 5 tentativas por e-mail e 20 por IP a cada 15 minutos
		const ip = getClientAddress();
		const chave = `login:${ip}:${email}`;
		if (passouDoLimite(chave, 5, 15) || passouDoLimite(`login-ip:${ip}`, 20, 15)) {
			return fail(429, { email, erro: 'Muitas tentativas. Espere 15 minutos e tente de novo.' });
		}

		const { rows } = await db.query<{ id: number; senhaHash: string }>(
			'SELECT id, senha_hash AS "senhaHash" FROM usuarios WHERE email = $1',
			[email]
		);
		const usuario = rows[0];
		const senhaCerta =
			typeof senha === 'string' &&
			(await conferirSenha(senha, usuario?.senhaHash ?? (await hashFalso)));

		if (!usuario || !senhaCerta) {
			return fail(400, { email, erro: 'E-mail ou senha incorretos.' });
		}

		limparTentativas(chave);
		await criarSessao(cookies, usuario.id);
		redirect(303, caminhoSeguro(url.searchParams.get('volta')));
	}
} satisfies Actions;
