<script lang="ts">
	import { page } from '$app/state';
	import { categorias } from '#lib/avisos.js';
	import { formatarData } from '#lib/formato.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const excluido = $derived(page.url.searchParams.has('excluido'));
	const filtrando = $derived(
		Boolean(data.filtros.tipo || data.filtros.categoria || data.filtros.localId || data.filtros.busca)
	);

	// monta o link de outra página mantendo os filtros atuais
	function linkPagina(numero: number) {
		const parametros = new URLSearchParams(page.url.search);
		parametros.set('pagina', String(numero));
		return '?' + parametros.toString();
	}
</script>

<svelte:head>
	<title>Mural | Ach.ei</title>
</svelte:head>

<div class="titulo-pagina">
	<div>
		<h1>Mural de itens</h1>
		<p class="introducao">
			{data.filtros.status === 'devolvido' ? 'Itens que já voltaram para o dono' : 'Itens perdidos e encontrados no campus'}
		</p>
	</div>
	<a class="botao" href="/registrar">Registrar item <span aria-hidden="true">+</span></a>
</div>

{#if excluido}
	<p class="aviso-status" role="status">Aviso excluído.</p>
{/if}

<form class="filtros" method="GET" role="search">
	<div class="campo busca">
		<label for="busca">Buscar</label>
		<input id="busca" name="busca" type="search" value={data.filtros.busca ?? ''} placeholder="Ex.: garrafa, chave, relógio" maxlength="60" />
	</div>
	<div class="campo">
		<label for="tipo">Situação</label>
		<select id="tipo" name="tipo">
			<option value="">Todos</option>
			<option value="perdido" selected={data.filtros.tipo === 'perdido'}>Perdidos</option>
			<option value="encontrado" selected={data.filtros.tipo === 'encontrado'}>Encontrados</option>
		</select>
	</div>
	<div class="campo">
		<label for="categoria">Categoria</label>
		<select id="categoria" name="categoria">
			<option value="">Todas</option>
			{#each Object.entries(categorias) as [valor, nome] (valor)}
				<option value={valor} selected={data.filtros.categoria === valor}>{nome}</option>
			{/each}
		</select>
	</div>
	<div class="campo">
		<label for="local">Local</label>
		<select id="local" name="local">
			<option value="">Todos</option>
			{#each data.locais as local (local.id)}
				<option value={local.id} selected={data.filtros.localId === local.id}>{local.nome}</option>
			{/each}
		</select>
	</div>
	<div class="campo">
		<label for="status">Mostrar</label>
		<select id="status" name="status">
			<option value="aberto">Em aberto</option>
			<option value="devolvido" selected={data.filtros.status === 'devolvido'}>Já devolvidos</option>
		</select>
	</div>
	<button class="botao" type="submit">Filtrar</button>
	{#if filtrando}
		<a href="/mural">Limpar filtros</a>
	{/if}
</form>

{#if data.itens.length === 0}
	<p class="vazio">{filtrando ? 'Nenhum item com esses filtros.' : 'Nenhum aviso por aqui ainda.'}</p>
{:else}
	<div class="colunas cabecalho-lista" aria-hidden="true">
		<span>Situação</span>
		<span>Item</span>
		<span>Local</span>
	</div>
	<ul class="lista" aria-label="Itens perdidos e encontrados">
		{#each data.itens as item (item.id)}
			<li class="colunas" class:selecionado={page.url.hash === '#item-' + item.id} id={'item-' + item.id}>
				<span class:perdido={item.tipo === 'perdido'} class="situacao">
					{item.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
				</span>
				<div>
					<h2><a href={'/mural/' + item.id}>{item.nome}</a></h2>
					<p class="descricao">{item.descricao}</p>
					<p class="detalhes">
						{categorias[item.categoria]}
						{#if item.sensivel}· <strong>item sensível</strong>{/if}
					</p>
					{#if item.temFoto && !item.sensivel}
						<a href={'/mural/' + item.id} class="foto" aria-label={'Ver ' + item.nome}>
							<img src={'/mural/' + item.id + '/foto'} alt="" width="112" height="84" loading="lazy" />
						</a>
					{/if}
				</div>
				<div class="local">
					<p>{item.local}{item.localDetalhe ? ' · ' + item.localDetalhe : ''}</p>
					<p class="data">Publicado em {formatarData(item.criadoEm)} por {item.autor}</p>
				</div>
			</li>
		{/each}
	</ul>
{/if}

{#if data.filtros.pagina > 1 || data.temMais}
	<nav class="paginas" aria-label="Páginas">
		{#if data.filtros.pagina > 1}
			<a href={linkPagina(data.filtros.pagina - 1)}>← Anteriores</a>
		{/if}
		<span>Página {data.filtros.pagina}</span>
		{#if data.temMais}
			<a href={linkPagina(data.filtros.pagina + 1)}>Próximos →</a>
		{/if}
	</nav>
{/if}

<style>
	.lista {
		margin: 0 0 3rem;
		padding: 0;
		overflow: hidden;
		border: 1px solid var(--borda);
		border-top: 0;
		border-radius: 0 0 0.9rem 0.9rem;
		background: var(--papel);
		list-style: none;
	}

	.colunas {
		display: grid;
		grid-template-columns: 9rem minmax(0, 2.2fr) minmax(0, 1fr);
		align-items: baseline;
		gap: 1rem;
		padding-inline: 1.2rem;
	}

	.cabecalho-lista {
		padding-block: 0.65rem;
		border-radius: 0.9rem 0.9rem 0 0;
		background: var(--azul);
		color: var(--papel);
		font-size: 0.83rem;
		font-weight: 650;
	}

	li {
		padding-block: 1.1rem;
		scroll-margin-top: 1rem;
		overflow-wrap: anywhere;
	}

	li:target, .selecionado {
		background: #f4fbdc;
		box-shadow: inset 4px 0 var(--azul);
	}

	li + li {
		border-top: 1px solid var(--borda);
	}

	.situacao {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		justify-self: start;
		padding: 0.24rem 0.55rem;
		border-radius: 0.36rem;
		background: #eaf0ff;
		color: #263caa;
		font-size: 0.85rem;
		font-weight: 700;
	}

	.situacao::before {
		width: 0.45rem;
		height: 0.45rem;
		border-radius: 50%;
		background: currentColor;
		content: '';
	}

	.perdido {
		background: #fff0da;
		color: #874109;
	}

	h2 {
		font-size: 1.2rem;
		line-height: 1.25;
	}

	.descricao, .local {
		color: var(--suave);
	}

	.descricao {
		margin: 0.3rem 0 0;
	}

	.foto {
		display: block;
		width: fit-content;
		margin-top: 0.65rem;
		border: 1px solid var(--borda);
		border-radius: 0.5rem;
	}

	.foto img {
		display: block;
		object-fit: cover;
		border-radius: inherit;
	}

	.local {
		margin: 0;
		font-size: 0.92rem;
	}

	.local p {
		margin: 0;
	}

	.local .data {
		font-size: 0.82rem;
	}


	.filtros {
		display: flex;
		align-items: end;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-bottom: 1.25rem;
	}

	.filtros .busca {
		flex: 1 1 14rem;
	}

	.detalhes {
		margin: 0.3rem 0 0;
		color: var(--suave);
		font-size: 0.85rem;
	}

	h2 a {
		color: inherit;
		text-decoration: none;
	}

	h2 a:hover {
		color: var(--azul);
		text-decoration: underline;
	}

	.paginas {
		display: flex;
		justify-content: center;
		gap: 1.5rem;
		margin: -1.5rem 0 3rem;
	}

	.aviso-status, .vazio {
		margin: 0 0 1rem;
		padding: 0.7rem 0.85rem;
		border-radius: 0.55rem;
	}

	.aviso-status {
		border-left: 3px solid #4c7426;
		background: #eef7de;
	}

	.vazio {
		border: 1px dashed var(--borda);
		color: var(--suave);
	}

	@media (max-width: 680px) {
		.colunas {
			grid-template-columns: 1fr;
			gap: 0.35rem;
			padding-inline: 0.75rem;
		}

		.cabecalho-lista {
			display: none;
		}

		.lista {
			border-top: 1px solid var(--borda);
			border-radius: 0.9rem;
		}

		.local {
			font-weight: 650;
		}
	}
</style>
