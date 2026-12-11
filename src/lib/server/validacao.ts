import { categorias, limites, type Categoria, type DadosItem, type ErrosItem, type TipoItem } from '#lib/avisos.js';
import { db } from './db.js';
import { lerFoto } from './fotos.js';
import type { NovoItem } from './itens.js';

export function lerCampo(dados: FormData, campo: string) {
	const valor = dados.get(campo);
	return typeof valor === 'string' ? valor.trim() : '';
}

// Array.from conta um emoji como 1 caractere, igual ao postgres
export function tamanhoValido(texto: string, limite: { min: number; max: number }) {
	const tamanho = Array.from(texto).length;
	return tamanho >= limite.min && tamanho <= limite.max;
}

async function localExiste(id: string) {
	if (!/^\d{1,9}$/.test(id)) return false;
	const { rowCount } = await db.query('SELECT 1 FROM locais WHERE id = $1', [Number(id)]);
	return rowCount === 1;
}

// Usada no cadastro e na edição
export async function validarItem(dados: FormData) {
	const valores: DadosItem = {
		tipo: lerCampo(dados, 'tipo'),
		categoria: lerCampo(dados, 'categoria'),
		nome: lerCampo(dados, 'nome'),
		localId: lerCampo(dados, 'localId'),
		localDetalhe: lerCampo(dados, 'localDetalhe'),
		descricao: lerCampo(dados, 'descricao'),
		sensivel: dados.get('sensivel') === 'sim',
		pergunta: lerCampo(dados, 'pergunta')
	};
	const { foto, erro: erroFoto } = await lerFoto(dados.get('foto'));

	const erros: ErrosItem = {
		tipo: ['perdido', 'encontrado'].includes(valores.tipo) ? '' : 'Escolha uma situação.',
		categoria: valores.categoria in categorias ? '' : 'Escolha uma categoria.',
		nome: tamanhoValido(valores.nome, limites.nome) ? '' : 'Use de 3 a 60 caracteres no nome.',
		localId: (await localExiste(valores.localId)) ? '' : 'Escolha um local.',
		localDetalhe: tamanhoValido(valores.localDetalhe, limites.localDetalhe)
			? ''
			: 'Use até 80 caracteres no ponto de referência.',
		descricao: tamanhoValido(valores.descricao, limites.descricao)
			? ''
			: 'Escreva uma descrição com 10 a 240 caracteres.',
		// a pergunta só é obrigatória em item sensível encontrado
		pergunta:
			valores.sensivel && valores.tipo === 'encontrado' && !tamanhoValido(valores.pergunta, limites.pergunta)
				? 'Escreva uma pergunta com 10 a 120 caracteres.'
				: '',
		foto: erroFoto ?? ''
	};

	const temErro = Object.values(erros).some((erro) => erro !== '');

	// item sensível só faz sentido para quem encontrou: quem perdeu não tem o que esconder
	const sensivel = valores.sensivel && valores.tipo === 'encontrado';
	const item: NovoItem = {
		tipo: valores.tipo as TipoItem,
		categoria: valores.categoria as Categoria,
		nome: valores.nome,
		localId: Number(valores.localId),
		localDetalhe: valores.localDetalhe,
		descricao: valores.descricao,
		sensivel,
		pergunta: sensivel ? valores.pergunta : null
	};

	return { valores, erros, foto, temErro, item };
}
