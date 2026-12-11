import { categorias, type Categoria, type TipoItem } from '#lib/avisos.js';
import { lerId, listarItens, listarLocais } from '#lib/server/itens.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const parametro = (nome: string) => url.searchParams.get(nome)?.trim() ?? '';

	// valores inválidos na URL são ignorados em vez de dar erro
	const tipo = parametro('tipo');
	const categoria = parametro('categoria');
	const filtros = {
		tipo: tipo === 'perdido' || tipo === 'encontrado' ? (tipo as TipoItem) : undefined,
		categoria: categoria in categorias ? (categoria as Categoria) : undefined,
		localId: lerId(parametro('local')),
		busca: parametro('busca').slice(0, 60) || undefined,
		status: parametro('status') === 'devolvido' ? ('devolvido' as const) : ('aberto' as const),
		pagina: lerId(parametro('pagina')) ?? 1
	};

	const [{ itens, temMais }, locais] = await Promise.all([listarItens(filtros), listarLocais()]);
	return { itens, temMais, filtros, locais };
};
