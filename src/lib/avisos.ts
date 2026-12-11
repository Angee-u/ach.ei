// Tipos e listas usados no servidor e nas páginas

export type TipoItem = 'perdido' | 'encontrado';
export type StatusItem = 'aberto' | 'devolvido';

export const categorias = {
	documentos: 'Documentos e cartões',
	eletronicos: 'Eletrônicos',
	chaves: 'Chaves',
	roupas: 'Roupas',
	material: 'Material escolar',
	garrafas: 'Garrafas e potes',
	acessorios: 'Acessórios',
	outros: 'Outros'
} as const;

export type Categoria = keyof typeof categorias;

export type Local = { id: number; nome: string };

// o que vem do formulário de item, ainda como texto
export type DadosItem = {
	tipo: string;
	categoria: string;
	nome: string;
	localId: string;
	localDetalhe: string;
	descricao: string;
	sensivel: boolean;
	pergunta: string;
};

export type ErrosItem = Partial<Record<keyof DadosItem | 'foto', string>>;

export const limites = {
	nome: { min: 3, max: 60 },
	localDetalhe: { min: 0, max: 80 },
	descricao: { min: 10, max: 240 },
	pergunta: { min: 10, max: 120 }
};

export const diasValidade = 60;
