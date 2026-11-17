import { fail } from '@sveltejs/kit';
import { lerFoto } from '#lib/server/fotos.js';
import { itens } from '#lib/server/itens.js';
import type { Actions } from './$types';

function lerCampo(dados: FormData, campo: string) {
	const valor = dados.get(campo);
	return typeof valor === 'string' ? valor.trim() : '';
}

export const actions = {
	default: async ({ request }) => {
		const dados = await request.formData();
		const tipo = lerCampo(dados, 'tipo');
		const nome = lerCampo(dados, 'nome');
		const local = lerCampo(dados, 'local');
		const descricao = lerCampo(dados, 'descricao');
		const tipoValido = tipo === 'perdido' || tipo === 'encontrado';
		const { foto, erro: erroFoto } = await lerFoto(dados.get('foto'));

		const erros = {
			tipo: tipoValido ? '' : 'Escolha uma situação.',
			nome: nome.length < 3 || nome.length > 60 ? 'Use de 3 a 60 caracteres no nome.' : '',
			local: local.length < 3 || local.length > 80 ? 'Use de 3 a 80 caracteres no local.' : '',
			descricao:
				descricao.length < 10 || descricao.length > 240
					? 'Escreva uma descrição com 10 a 240 caracteres.'
					: '',
			foto: erroFoto
		};

		if (!tipoValido || erros.nome || erros.local || erros.descricao || erros.foto) {
			return fail(400, {
				erros,
				reanexarFoto: Boolean(foto),
				valores: { tipo, nome, local, descricao }
			});
		}

		const id = (itens[0]?.id ?? 0) + 1;
		itens.unshift({ id, tipo, nome, local, descricao, foto });

		return { publicado: nome, id };
	}
} satisfies Actions;
