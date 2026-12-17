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

	// sem JS o painel de filtros fica sempre aberto; o botão só aparece com JS
	let js = $state(false);
	let filtrosAbertos = $state(false);
	$effect(() => {
		js = true;
	});

	function semParametro(nome: string) {
		const parametros = new URLSearchParams(page.url.search);
		parametros.delete(nome);
		parametros.delete('pagina');
		const texto = parametros.toString();
		return page.url.pathname + (texto ? '?' + texto : '');
	}

	const ativos = $derived.by(() => {
		const f = data.filtros;
		const lista: { texto: string; remover: string }[] = [];
		if (f.busca) lista.push({ texto: 'Busca: ' + f.busca, remover: semParametro('busca') });
		if (f.tipo) lista.push({ texto: f.tipo === 'perdido' ? 'Perdidos' : 'Encontrados', remover: semParametro('tipo') });
		if (f.categoria) lista.push({ texto: categorias[f.categoria] ?? String(f.categoria), remover: semParametro('categoria') });
		if (f.localId) lista.push({ texto: data.locais.find((l) => l.id === f.localId)?.nome ?? 'Local', remover: semParametro('local') });
		if (f.status === 'devolvido') lista.push({ texto: 'Já devolvidos', remover: semParametro('status') });
		return lista;
	});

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

<div class="area-filtros" class:js>
	<div class="barra-filtros">
		<button type="button" class="botao-filtros" aria-expanded={filtrosAbertos} aria-controls="painel-filtros" onclick={() => (filtrosAbertos = !filtrosAbertos)}>
			<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg>
			Filtros
			{#if ativos.length}<span class="qtd">{ativos.length}</span>{/if}
		</button>
		{#if ativos.length}
			<ul class="chips" aria-label="Filtros ativos">
				{#each ativos as filtro (filtro.texto)}
					<li><a class="chip" href={filtro.remover} aria-label={'Remover filtro: ' + filtro.texto}>{filtro.texto} <span aria-hidden="true">×</span></a></li>
				{/each}
			</ul>
		{/if}
	</div>

<form id="painel-filtros" class="filtros" class:fechado={js && !filtrosAbertos} method="GET" role="search">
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
</div>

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
				<span class:perdido={item.tipo === 'perdido'} class:encontrado={item.tipo === 'encontrado'} class="situacao">
					{item.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
				</span>
				<div>
					<h2><a href={'/mural/' + item.id}>{item.nome}</a></h2>
					<p class="descricao">{item.descricao}</p>
					<p class="detalhes">
						{categorias[item.categoria]}
						{#if item.sensivel}<span class="etiqueta sensivel">Item sensível</span>{/if}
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
		background: var(--encontrado-fundo);
		color: var(--encontrado-texto);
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
		background: var(--perdido-fundo);
		color: var(--perdido-texto);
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

	.barra-filtros {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem;
		margin-bottom: 0.75rem;
	}

	.botao-filtros {
		display: none;
		align-items: center;
		gap: 0.45rem;
		min-height: 2.75rem;
		padding: 0 0.9rem;
		border: 1px solid var(--azul);
		border-radius: 0.65rem;
		background: var(--papel);
		color: var(--azul);
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}

	.qtd {
		min-width: 1.3rem;
		padding: 0 0.35rem;
		border-radius: 1rem;
		background: var(--azul);
		color: var(--papel);
		font-size: 0.78rem;
		text-align: center;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		min-height: 2rem;
		padding: 0 0.7rem;
		border-radius: 1rem;
		background: #eaf0ff;
		color: #263caa;
		font-size: 0.85rem;
		font-weight: 650;
		text-decoration: none;
	}

	.chip:hover {
		background: #dbe5ff;
	}

	.filtros .busca {
		flex: 1 1 14rem;
	}

	.detalhes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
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
		.area-filtros.js .botao-filtros {
			display: inline-flex;
		}

		.filtros.fechado {
			display: none;
		}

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
