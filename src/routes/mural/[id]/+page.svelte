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
	const podePedir = $derived(
		aberto && Boolean(data.usuario) && !data.dono && !data.meuPedido && !form?.contato?.enviado
	);
</script>

<svelte:head>
	<title>{item.nome} | Ach.ei</title>
</svelte:head>

<p class="voltar"><a href="/mural">← Voltar ao mural</a></p>

<header class="topo">
	<div class="etiquetas">
		<span class="etiqueta" class:perdido={item.tipo === 'perdido'} class:encontrado={item.tipo === 'encontrado'}>
			{item.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
		</span>
		{#if item.status === 'devolvido'}
			<span class="etiqueta devolvido">Devolvido</span>
		{:else if item.expirado}
			<span class="etiqueta vencido">Vencido</span>
		{/if}
		{#if item.sensivel}
			<span class="etiqueta sensivel">Item sensível</span>
		{/if}
	</div>
	<h1>{item.nome}</h1>
	<p class="resumo">
		{item.local}{item.localDetalhe ? ' · ' + item.localDetalhe : ''} · publicado em {formatarData(item.criadoEm)}
	</p>
	<div class="acoes-topo">
		{#if podePedir}
			<a class="botao pedir-topo" href="#contato">{item.tipo === 'encontrado' ? 'É meu! Pedir contato' : 'Achei! Pedir contato'}</a>
		{/if}
		{#if data.podeEditar}
			<a class="botao-secundario" href={'/mural/' + item.id + '/editar'}>Editar</a>
		{/if}
	</div>
</header>

{#if page.url.searchParams.has('editado')}
	<p class="feedback" role="status">Alterações salvas.</p>
{/if}

<div class="detalhe">
	<div class="principal">
		{#if data.mostrarFoto}
			<a class="moldura" href={'/mural/' + item.id + '/foto'} data-sveltekit-reload>
				<img class="foto" src={'/mural/' + item.id + '/foto'} alt={'Foto de ' + item.nome} />
			</a>
		{:else}
			<div class="moldura sem-foto">
				<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					{#if item.sensivel}
						<rect x="4" y="11" width="16" height="10" rx="2" />
						<path d="M8 11V7a4 4 0 0 1 8 0v4" />
					{:else}
						<rect x="3" y="5" width="18" height="14" rx="2" />
						<circle cx="9" cy="10" r="1.6" />
						<path d="M21 16l-5-5-8 8" />
					{/if}
				</svg>
				<p>
					{#if item.sensivel}
						Foto protegida: item sensível. Só quem publicou vê.
					{:else}
						Este aviso não tem foto.
					{/if}
				</p>
			</div>
		{/if}

		<section class="cartao" aria-labelledby="titulo-descricao">
			<h2 id="titulo-descricao">Descrição</h2>
			<p class="descricao">{item.descricao}</p>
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
		</section>
	</div>

	<aside class="lateral">
		{#if data.dono}
			<div class="cartao">
				<p>Este aviso é seu. Os pedidos de contato aparecem em <a href="/meus-registros">Meus registros</a>.</p>
			</div>
		{:else if !aberto}
			<div class="cartao"><p>Este aviso não recebe mais pedidos de contato.</p></div>
		{:else if !data.usuario}
			<div class="cartao chamada">
				<h2>{item.tipo === 'encontrado' ? 'É seu?' : 'Você achou?'}</h2>
				<p>Entre na sua conta para falar com quem publicou.</p>
				<a class="botao" href={linkEntrar}>Entrar para pedir contato</a>
			</div>
		{:else if data.meuPedido || form?.contato?.enviado}
			<div class="cartao chamada" role="status">
				<h2>Pedido enviado</h2>
				<p>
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
			<form id="contato" method="POST" action="?/contato" class="cartao formulario chamada">
				<h2>{item.tipo === 'encontrado' ? 'É seu?' : 'Você achou?'}</h2>
				<ol class="passos">
					<li>Envie um pedido de contato.</li>
					<li>Quem publicou aceita ou recusa.</li>
					<li>Se aceitar, vocês veem o e-mail um do outro.</li>
				</ol>
				{#if form?.contato?.erro}<p class="mensagem-erro" role="alert">{form.contato.erro}</p>{/if}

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
					{#if form?.contato?.erros?.mensagem}<p class="mensagem-erro">{form.contato.erros.mensagem}</p>{/if}
				</div>
				<button class="botao" type="submit">Pedir contato</button>
			</form>
		{/if}

		<ListaParecidos
			itens={data.parecidos}
			titulo={item.tipo === 'perdido' ? 'Itens encontrados parecidos' : 'Pode ser de alguém que perdeu'}
		/>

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
	</aside>
</div>

<style>
	.voltar {
		margin: 1.2rem 0 0;
	}

	.topo {
		padding-block: 0.8rem 1.4rem;
	}

	.etiquetas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.6rem;
	}

	h1 {
		font-size: clamp(2.4rem, 6vw, 4.2rem);
		overflow-wrap: anywhere;
	}

	.resumo {
		margin: 0.6rem 0 0;
		color: var(--suave);
	}

	.acoes-topo {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		margin-top: 1rem;
	}

	.acoes-topo:empty {
		display: none;
	}

	.acoes-topo .botao-secundario {
		display: inline-flex;
		align-items: center;
		min-height: 2.85rem;
	}

	.detalhe {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		align-items: start;
		gap: 1.25rem;
		margin-bottom: 2rem;
	}

	.principal,
	.lateral {
		display: grid;
		gap: 1.1rem;
		min-width: 0;
	}

	.moldura {
		display: grid;
		place-items: center;
		min-height: 14rem;
		overflow: hidden;
		border: 1px solid var(--borda);
		border-radius: 1.1rem;
		background: var(--papel);
	}

	.foto {
		display: block;
		width: 100%;
		max-height: 32rem;
		object-fit: contain;
	}

	.sem-foto {
		padding: 1.5rem;
		background: var(--fundo);
		color: var(--suave);
		text-align: center;
	}

	.sem-foto p {
		max-width: 30ch;
		margin: 0.4rem 0 0;
	}

	h2 {
		font-size: 1.25rem;
		line-height: 1.2;
	}

	.descricao {
		margin: 0.5rem 0 0;
		overflow-wrap: anywhere;
		white-space: pre-line;
	}

	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.3rem 1rem;
		margin: 1rem 0 0;
	}

	dt {
		color: var(--suave);
		font-weight: 650;
	}

	dd {
		margin: 0;
	}

	/* bloco de contato: borda azul e faixa de destaque */
	.chamada {
		border: 2px solid var(--azul);
		border-top-width: 6px;
	}

	.chamada p {
		margin: 0.4rem 0 0.8rem;
	}

	.passos {
		margin: 0;
		padding-left: 1.2rem;
		color: var(--suave);
		font-size: 0.92rem;
	}

	.denuncia {
		color: var(--suave);
	}

	.denuncia summary {
		cursor: pointer;
	}

	.denuncia form {
		margin-top: 0.6rem;
	}

	@media (min-width: 736px) {
		.pedir-topo {
			display: none;
		}
	}

	@media (max-width: 735px) {
		.detalhe {
			grid-template-columns: 1fr;
		}

		.moldura {
			min-height: 11rem;
		}
	}
</style>
