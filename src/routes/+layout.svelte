<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { LayoutProps } from './$types';
	import './app.css';

	let { children }: LayoutProps = $props();

	const paginas = [
		{ rota: '/', nome: 'Início' },
		{ rota: '/mural', nome: 'Mural' },
		{ rota: '/registrar', nome: 'Registrar item' }
	] as const;
</script>

<svelte:head>
	<meta name="theme-color" content="#f0f2f9" />
</svelte:head>

<header class="cabecalho">
	<div class="largura barra">
		<a href={resolve('/')} class="marca">Ach.ei</a>
		<nav aria-label="Navegação principal">
			{#each paginas as { rota, nome }}
				<a href={resolve(rota)} aria-current={page.route.id === rota ? 'page' : undefined}>
					{nome}
				</a>
			{/each}
		</nav>
	</div>
</header>

<main class="largura">
	{@render children()}
</main>

<footer>
	<div class="largura rodape">
		<span class="marca">Ach.ei</span>
	</div>
</footer>
