<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import type { LayoutProps } from './$types';
	import './app.css';

	let { children, data }: LayoutProps = $props();

	const paginas = $derived(
		data.usuario
			? [
					{ rota: '/mural', nome: 'Mural' },
					{ rota: '/registrar', nome: 'Registrar item' },
					{ rota: '/meus-registros', nome: 'Meus registros' },
					{ rota: '/alertas', nome: 'Alertas' },
					...(data.usuario.papel === 'admin' ? [{ rota: '/admin', nome: 'Moderação' }] : [])
				]
			: [
					{ rota: '/mural', nome: 'Mural' },
					{ rota: '/registrar', nome: 'Registrar item' },
					{ rota: '/estatisticas', nome: 'Estatísticas' }
				]
	);
</script>

<svelte:head>
	<meta name="theme-color" content="#f0f2f9" />
</svelte:head>

<header class="cabecalho">
	<div class="largura barra">
		<a href={resolve('/')} class="marca">Ach.ei</a>
		<nav aria-label="Navegação principal">
			{#each paginas as { rota, nome } (rota)}
				<a href={rota} aria-current={page.route.id === rota ? 'page' : undefined}>
					{nome}
				</a>
			{/each}

			{#if data.usuario}
				<a href={resolve('/notificacoes')} aria-current={page.route.id === '/notificacoes' ? 'page' : undefined}>
					Notificações{#if data.naoLidas}&nbsp;<span class="contador">{data.naoLidas}</span>{/if}
				</a>
				<form method="POST" action="/sair">
					<button class="sair" type="submit">Sair</button>
				</form>
			{:else}
				<a href={resolve('/entrar')} aria-current={page.route.id === '/entrar' ? 'page' : undefined}>Entrar</a>
			{/if}
		</nav>
	</div>
</header>

<main class="largura">
	{@render children()}
</main>

<footer>
	<div class="largura rodape">
		<span class="marca">Ach.ei</span>
		<a href={resolve('/estatisticas')}>Estatísticas</a>
	</div>
</footer>

<style>
	.contador {
		padding: 0 0.4rem;
		border-radius: 1rem;
		background: var(--azul);
		color: var(--papel);
		font-size: 0.75rem;
	}

	.sair {
		padding: 0.35rem 0;
		border: 0;
		background: none;
		color: var(--texto);
		font: inherit;
		font-size: 0.88rem;
		font-weight: 650;
		cursor: pointer;
	}

	.sair:hover {
		color: var(--azul);
	}
</style>
