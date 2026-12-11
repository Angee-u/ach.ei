import type { Handle } from '@sveltejs/kit/hooks';
import { lerSessao } from '#lib/server/auth.js';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.usuario = await lerSessao(event.cookies);

	const resposta = await resolve(event);

	// cabeçalhos de segurança. A Content-Security-Policy está no vite.config.ts
	resposta.headers.set('X-Content-Type-Options', 'nosniff');
	resposta.headers.set('X-Frame-Options', 'DENY');
	resposta.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	resposta.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

	return resposta;
};
