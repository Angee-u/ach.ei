import { defineEnvVars } from '@sveltejs/kit/env';

// devolver o valor (ou undefined) deixa a variável opcional
const opcional = (valor: string | undefined) => valor || undefined;

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'URL de conexão do PostgreSQL'
	},
	SMTP_URL: {
		description: 'Servidor de e-mail, ex.: smtps://usuario:senha@smtp.exemplo.com. Sem ele os e-mails vão para o terminal',
		schema: opcional
	},
	EMAIL_REMETENTE: {
		description: 'Remetente dos e-mails, ex.: Ach.ei <nao-responda@exemplo.com>',
		schema: opcional
	}
});
