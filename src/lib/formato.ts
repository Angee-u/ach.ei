// fuso fixo pra data sair igual no servidor e no navegador
const formatoData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'America/Sao_Paulo' });

export function formatarData(data: Date) {
	return formatoData.format(data);
}
