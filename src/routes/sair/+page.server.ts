import { redirect } from '@sveltejs/kit';
import { encerrarSessao } from '#lib/server/auth.js';
import type { Actions, PageServerLoad } from './$types';

// sair só por POST, para um link ou imagem de outro site não deslogar ninguém
export const load: PageServerLoad = () => redirect(303, '/');

export const actions = {
	default: async ({ cookies }) => {
		await encerrarSessao(cookies);
		redirect(303, '/');
	}
} satisfies Actions;
