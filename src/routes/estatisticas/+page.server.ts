import { estatisticas } from '#lib/server/itens.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { numeros: await estatisticas() };
};
