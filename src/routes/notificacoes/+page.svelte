<script lang="ts">
	import { formatarData } from '#lib/formato.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Notificações | Ach.ei</title>
</svelte:head>

<div class="titulo-pagina">
	<div>
		<h1>Notificações</h1>
		<p class="introducao">Pedidos de contato, respostas e alertas.</p>
	</div>
</div>

{#if data.notificacoes.length === 0}
	<p class="vazio">Nada por aqui ainda.</p>
{:else}
	<ul class="lista-simples">
		{#each data.notificacoes as notificacao (notificacao.id)}
			<li class="cartao" class:nova={!notificacao.lida}>
				<a href={notificacao.link}>{notificacao.texto}</a>
				<span class="ajuda">{formatarData(notificacao.criadoEm)}</span>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.lista-simples {
		display: grid;
		gap: 0.6rem;
		margin: 0 0 3rem;
		padding: 0;
		list-style: none;
	}

	.lista-simples li {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}

	.nova {
		border-left: 4px solid var(--azul);
		background: #f4fbdc;
	}

	.vazio {
		color: var(--suave);
	}
</style>
