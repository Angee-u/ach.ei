import { error } from '@sveltejs/kit';
import { buscarFoto, lerId } from '#lib/server/itens.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, locals }) => {
	const id = lerId(params.id);
	const foto = id ? await buscarFoto(id) : undefined;

	// item sensível: para os outros, responde como se não tivesse foto
	const podeVer =
		foto && (!foto.sensivel || locals.usuario?.id === foto.usuarioId || locals.usuario?.papel === 'admin');
	if (!foto || !podeVer) {
		error(404, 'Foto não encontrada.');
	}

	return new Response(new Uint8Array(foto.conteudo), {
		headers: {
			'Content-Type': foto.tipo,
			'Cache-Control': foto.sensivel ? 'private, no-store' : 'no-store',
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
