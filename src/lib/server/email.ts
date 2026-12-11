import nodemailer from 'nodemailer';
import { EMAIL_REMETENTE, SMTP_URL } from '$app/env/private';

// Sem SMTP_URL no .env os e-mails só aparecem no terminal (bom para desenvolver).
const transporte = SMTP_URL ? nodemailer.createTransport(SMTP_URL) : null;

export function enviarEmail(para: string, assunto: string, texto: string) {
	if (!transporte) {
		console.log(`[e-mail para ${para}] ${assunto}\n${texto}\n`);
		return;
	}

	// não espera o envio: a página responde na hora e um erro de e-mail não quebra nada
	transporte
		.sendMail({ from: EMAIL_REMETENTE ?? 'Ach.ei <nao-responda@achei.local>', to: para, subject: assunto, text: texto })
		.catch((erro) => console.error('Erro ao enviar e-mail:', erro.message));
}
