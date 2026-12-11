import { error, fail } from '@sveltejs/kit';
import { exigirLogin } from '#lib/server/auth.js';
import { criarContato, jaPediuContato } from '#lib/server/contatos.js';
import { db } from '#lib/server/db.js';
import { buscarItem, itensParecidos, lerId } from '#lib/server/itens.js';
import { passouDoLimite } from '#lib/server/limite.js';
import { denunciar } from '#lib/server/moderacao.js';
import { notificar } from '#lib/server/notificacoes.js';
import { lerCampo, tamanhoValido } from '#lib/server/validacao.js';
import type { Actions, PageServerLoad } from './$types';

// mesmo formato em toda resposta, para a página saber o que mostrar
type RespostaContato = {
	erro?: string;
	erros?: { mensagem: string; resposta: string };
	mensagem?: string;
	resposta?: string;
	enviado?: boolean;
};
type RespostaDenuncia = { erro?: string; motivo?: string; enviada?: boolean };

async function carregarItem(texto: string) {
	const id = lerId(texto);
	const item = id ? await buscarItem(id) : undefined;
	if (!item) error(404, 'Aviso não encontrado.');
	return item;
}

export const load: PageServerLoad = async ({ params, locals }) => {
	const item = await carregarItem(params.id);
	const usuario = locals.usuario;
	const dono = usuario?.id === item.usuarioId;
	const admin = usuario?.papel === 'admin';

	return {
		item,
		dono,
		podeEditar: dono || admin,
		// foto de item sensível só aparece para o dono e a moderação
		mostrarFoto: item.temFoto && (!item.sensivel || dono || admin),
		meuPedido: usuario && !dono ? await jaPediuContato(item.id, usuario.id) : undefined,
		parecidos: item.status === 'aberto' ? await itensParecidos(item) : []
	};
};

export const actions = {
	// "É meu" (item encontrado) ou "Achei o seu" (item perdido)
	contato: async ({ params, request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const item = await carregarItem(params.id);
		const dados = await request.formData();
		const mensagem = lerCampo(dados, 'mensagem');
		const resposta = lerCampo(dados, 'resposta');

		if (item.usuarioId === usuario.id) {
			return fail(400, { contato: { erro: 'Esse aviso é seu.' } as RespostaContato });
		}
		if (item.status !== 'aberto' || item.expirado) {
			return fail(400, { contato: { erro: 'Esse aviso não está mais aberto.' } as RespostaContato });
		}

		const erros = {
			mensagem: tamanhoValido(mensagem, { min: 10, max: 300 }) ? '' : 'Escreva de 10 a 300 caracteres.',
			resposta:
				item.sensivel && !tamanhoValido(resposta, { min: 1, max: 120 }) ? 'Responda a pergunta.' : ''
		};
		if (erros.mensagem || erros.resposta) {
			return fail(400, { contato: { erros, mensagem, resposta } as RespostaContato });
		}
		if (passouDoLimite(`contato:${usuario.id}`, 20, 60)) {
			return fail(429, { contato: { erro: 'Muitos pedidos seguidos. Tente mais tarde.' } as RespostaContato });
		}

		const criado = await criarContato(item.id, usuario.id, mensagem, item.sensivel ? resposta : null);
		if (!criado) {
			return fail(400, { contato: { erro: 'Você já pediu contato para esse aviso.' } as RespostaContato });
		}

		const texto =
			item.tipo === 'encontrado'
				? `${usuario.nome} diz que "${item.nome}" é dele(a)`
				: `${usuario.nome} diz que achou "${item.nome}"`;
		await notificar(item.usuarioId, texto, '/meus-registros', url.origin);

		return { contato: { enviado: true } as RespostaContato };
	},

	denunciar: async ({ params, request, locals, url }) => {
		const usuario = exigirLogin(locals.usuario, url);
		const item = await carregarItem(params.id);
		const motivo = lerCampo(await request.formData(), 'motivo');

		if (!tamanhoValido(motivo, { min: 5, max: 200 })) {
			return fail(400, { denuncia: { erro: 'Explique o motivo em 5 a 200 caracteres.', motivo } as RespostaDenuncia });
		}
		if (item.usuarioId === usuario.id) {
			return fail(400, { denuncia: { erro: 'Você não pode denunciar o próprio aviso.', motivo } as RespostaDenuncia });
		}

		const nova = await denunciar(item.id, usuario.id, motivo);
		if (nova) {
			const { rows: admins } = await db.query<{ id: number }>("SELECT id FROM usuarios WHERE papel = 'admin'");
			for (const admin of admins) {
				await notificar(admin.id, `Nova denúncia: "${item.nome}"`, '/admin', url.origin);
			}
		}
		return { denuncia: { enviada: true } as RespostaDenuncia };
	}
} satisfies Actions;
