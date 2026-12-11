<script lang="ts">
	import { page } from '$app/state';
	import { categorias } from '#lib/avisos.js';
	import { formatarData } from '#lib/formato.js';
	import ListaParecidos from '#lib/components/ListaParecidos.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const item = $derived(data.item);
	const aberto = $derived(item.status === 'aberto' && !item.expirado);
	const linkEntrar = $derived('/entrar?volta=' + encodeURIComponent(page.url.pathname));
</script>

<svelte:head>
	<title>{item.nome} | Ach.ei</title>
</svelte:head>

<div class="titulo-pagina">
	<div>
		<span class="etiqueta" class:perdido={item.tipo === 'perdido'}>
			{item.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
		</span>
		{#if item.status === 'devolvido'}
			<span class="etiqueta neutra">Devolvido</span>
		{:else if item.expirado}
			<span class="etiqueta neutra">Vencido</span>
		{/if}
		<h1>{item.nome}</h1>
	</div>
	{#if data.podeEditar}
		<a class="botao" href={'/mural/' + item.id + '/editar'}>Editar</a>
	{/if}
</div>

{#if page.url.searchParams.has('editado')}
	<p class="feedback" role="status">Alterações salvas.</p>
{/if}

<div class="detalhe">
	<div class="cartao">
		<p>{item.descricao}</p>
		<dl>
			<dt>Categoria</dt>
			<dd>{categorias[item.categoria]}</dd>
			<dt>Local</dt>
			<dd>{item.local}{item.localDetalhe ? ' · ' + item.localDetalhe : ''}</dd>
			<dt>Publicado</dt>
			<dd>{formatarData(item.criadoEm)} por {item.autor}</dd>
			{#if item.devolvidoEm}
				<dt>Devolvido</dt>
				<dd>{formatarData(item.devolvidoEm)}</dd>
			{/if}
		</dl>

		{#if data.mostrarFoto}
			<a href={'/mural/' + item.id + '/foto'} data-sveltekit-reload>
				<img class="foto" src={'/mural/' + item.id + '/foto'} alt={'Foto de ' + item.nome} />
			</a>
		{:else if item.sensivel}
			<p class="ajuda">Item sensível: a foto fica visível só para quem publicou.</p>
		{/if}
	</div>

	<div>
		{#if data.dono}
			<div class="cartao">
				<p>Este aviso é seu. Os pedidos de contato aparecem em <a href="/meus-registros">Meus registros</a>.</p>
			</div>
		{:else if !aberto}
			<div class="cartao"><p>Este aviso não recebe mais pedidos de contato.</p></div>
		{:else if !data.usuario}
			<div class="cartao">
				<p><a href={linkEntrar}>Entre</a> para falar com quem publicou.</p>
			</div>
		{:else if data.meuPedido || form?.contato?.enviado}
			<div class="cartao">
				<p>
					Pedido de contato enviado.
					{#if data.meuPedido === 'aceito'}
						Foi aceito: veja o e-mail em <a href="/meus-registros">Meus registros</a>.
					{:else if data.meuPedido === 'recusado'}
						Quem publicou recusou o pedido.
					{:else}
						Você vai receber uma notificação quando responderem.
					{/if}
				</p>
			</div>
		{:else}
			<form method="POST" action="?/contato" class="cartao formulario">
				<h2>{item.tipo === 'encontrado' ? 'É seu?' : 'Você achou?'}</h2>
				{#if form?.contato?.erro}<p class="mensagem-erro">{form.contato.erro}</p>{/if}

				{#if item.sensivel}
					<div class="campo">
						<label for="resposta">{item.pergunta}</label>
						<input id="resposta" name="resposta" maxlength="120" value={form?.contato?.resposta ?? ''} required />
						<p class="ajuda">Só quem publicou vê a sua resposta.</p>
						{#if form?.contato?.erros?.resposta}<p class="mensagem-erro">{form.contato.erros.resposta}</p>{/if}
					</div>
				{/if}

				<div class="campo">
					<label for="mensagem">Mensagem</label>
					<textarea id="mensagem" name="mensagem" rows="3" minlength="10" maxlength="300" required
						placeholder="Conte algum detalhe que ajude a confirmar"
						value={form?.contato?.mensagem ?? ''}></textarea>
					<p class="ajuda">Se a pessoa aceitar, vocês dois veem o e-mail um do outro.</p>
					{#if form?.contato?.erros?.mensagem}<p class="mensagem-erro">{form.contato.erros.mensagem}</p>{/if}
				</div>
				<button class="botao" type="submit">Pedir contato</button>
			</form>
		{/if}

		{#if data.usuario && !data.dono}
			<details class="denuncia" open={Boolean(form?.denuncia?.erro)}>
				<summary>Denunciar este aviso</summary>
				{#if form?.denuncia?.enviada}
					<p>Obrigado, a moderação vai analisar.</p>
				{:else}
					<form method="POST" action="?/denunciar" class="formulario">
						<div class="campo">
							<label for="motivo">Motivo</label>
							<input id="motivo" name="motivo" maxlength="200" value={form?.denuncia?.motivo ?? ''} required />
							{#if form?.denuncia?.erro}<p class="mensagem-erro">{form.denuncia.erro}</p>{/if}
						</div>
						<button class="botao-secundario botao-perigo" type="submit">Enviar denúncia</button>
					</form>
				{/if}
			</details>
		{/if}

		<ListaParecidos
			itens={data.parecidos}
			titulo={item.tipo === 'perdido' ? 'Itens encontrados parecidos' : 'Pode ser de alguém que perdeu'}
		/>
	</div>
</div>

<p><a href="/mural">← Voltar ao mural</a></p>

<style>
	.detalhe {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		align-items: start;
		gap: 1.25rem;
		margin-bottom: 2rem;
	}

	.titulo-pagina h1 {
		margin-top: 0.5rem;
	}

	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.3rem 1rem;
		margin: 1rem 0;
	}

	dt {
		color: var(--suave);
		font-weight: 650;
	}

	dd {
		margin: 0;
	}

	.foto {
		display: block;
		max-width: 100%;
		max-height: 24rem;
		border-radius: 0.6rem;
		object-fit: contain;
	}

	h2 {
		font-size: 1.2rem;
	}

	.denuncia {
		margin-top: 1rem;
		color: var(--suave);
	}

	.denuncia summary {
		cursor: pointer;
	}

	.denuncia form {
		margin-top: 0.6rem;
	}

	@media (max-width: 735px) {
		.detalhe {
			grid-template-columns: 1fr;
		}
	}
</style>
