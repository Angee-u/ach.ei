import type { FotoItem } from './fotos.js';

export type TipoItem = 'perdido' | 'encontrado';

export type Item = {
	id: number;
	tipo: TipoItem;
	nome: string;
	local: string;
	descricao: string;
	foto?: FotoItem;
};

// Os registros existem apenas enquanto o servidor estiver rodando.
export const itens: Item[] = [
	{
		id: 3,
		tipo: 'encontrado',
		nome: 'Garrafa azul',
		local: 'Biblioteca · 2º andar',
		descricao: 'Garrafa de metal com um adesivo de montanha, deixada perto da janela.'
	},
	{
		id: 2,
		tipo: 'perdido',
		nome: 'Chave com chaveiro vermelho',
		local: 'Bloco B · Laboratório 2',
		descricao: 'Chave pequena com um chaveiro de tecido vermelho.'
	},
	{
		id: 1,
		tipo: 'encontrado',
		nome: 'Caderno quadriculado',
		local: 'Cantina · Mesa do fundo',
		descricao: 'Caderno de capa verde encontrado em cima da mesa.'
	}
];
