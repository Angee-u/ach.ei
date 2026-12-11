<script lang="ts">
	import { categorias } from '#lib/avisos.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const n = $derived(data.numeros);
	const taxa = $derived(
		n.abertos + n.devolvidos ? Math.round((n.devolvidos / (n.abertos + n.devolvidos)) * 100) : 0
	);
</script>

<svelte:head>
	<title>Estatísticas | Ach.ei</title>
</svelte:head>

<div class="titulo-pagina">
	<div>
		<h1>Estatísticas</h1>
		<p class="introducao">Como o mural está funcionando no campus.</p>
	</div>
</div>

<div class="numeros">
	<div class="cartao"><strong>{n.abertos}</strong><span>avisos em aberto</span></div>
	<div class="cartao"><strong>{n.devolvidos}</strong><span>itens devolvidos</span></div>
	<div class="cartao"><strong>{taxa}%</strong><span>dos avisos terminam em devolução</span></div>
	<div class="cartao">
		<strong>{n.diasAteDevolver ?? '–'}</strong><span>dias, em média, até a devolução</span>
	</div>
</div>

<div class="tabelas">
	<section class="cartao">
		<h2>Onde mais se perde coisa</h2>
		<ol>
			{#each n.porLocal as local (local.nome)}
				<li>{local.nome} <span class="ajuda">({local.total})</span></li>
			{:else}
				<li>Sem dados ainda.</li>
			{/each}
		</ol>
	</section>
	<section class="cartao">
		<h2>Por categoria</h2>
		<ol>
			{#each n.porCategoria as linha (linha.categoria)}
				<li>{categorias[linha.categoria]} <span class="ajuda">({linha.total})</span></li>
			{/each}
		</ol>
	</section>
</div>

<style>
	.numeros, .tabelas {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
		gap: 0.9rem;
		margin-bottom: 1.5rem;
	}

	.numeros strong {
		display: block;
		font-family: var(--fonte-titulo);
		font-size: 2.6rem;
		line-height: 1;
	}

	.numeros span {
		color: var(--suave);
	}

	.tabelas {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		margin-bottom: 3rem;
	}

	h2 {
		font-size: 1.2rem;
	}

	ol {
		margin: 0.8rem 0 0;
	}
</style>
