import { itens } from '#lib/server/itens.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	return {
		itens: itens.map(({ foto, ...item }) => ({ ...item, temFoto: Boolean(foto) }))
	};
};
