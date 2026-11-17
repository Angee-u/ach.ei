import { error } from '@sveltejs/kit';
import { itens } from '#lib/server/itens.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ params }) => {
	const foto = itens.find((item) => String(item.id) === params.id)?.foto;
	if (!foto) {
		error(404, 'Foto não encontrada.');
	}

	return new Response(foto.conteudo, {
		headers: {
			'Content-Type': foto.tipo,
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
