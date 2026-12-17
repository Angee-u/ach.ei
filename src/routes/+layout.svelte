<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { afterNavigate } from '$app/navigation';
	import type { LayoutProps } from './$types';
	import './app.css';

	let { children, data }: LayoutProps = $props();

	// Sem JavaScript o menu fica sempre aberto. O botão só aparece depois que o JS carrega
	let js = $state(false);
	let aberto = $state(false);
	let botao: HTMLButtonElement | undefined = $state();

	$effect(() => {
		js = true;
	});

	// fecha o menu ao trocar de página
	afterNavigate(() => {
		aberto = false;
	});

	function teclar(evento: KeyboardEvent) {
		if (evento.key === 'Escape' && aberto) {
			aberto = false;
			botao?.focus();
		}
	}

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

	const textoContador = $derived(data.naoLidas > 99 ? '99+' : String(data.naoLidas));
</script>

<svelte:head>
	<meta name="theme-color" content="#f0f2f9" />
</svelte:head>

<svelte:window onkeydown={teclar} />

<header class="cabecalho" class:js>
	<div class="largura barra">
		<a href={resolve('/')} class="marca">Ach.ei</a>

		<div class="acoes">
			{#if data.usuario}
				<a
					class="sino"
					href={resolve('/notificacoes')}
					aria-current={page.route.id === '/notificacoes' ? 'page' : undefined}
					aria-label={data.naoLidas ? `Notificações, ${data.naoLidas} não lidas` : 'Notificações'}
				>
					<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
						<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
						<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
					</svg>
					{#if data.naoLidas}
						<span class="contador" aria-hidden="true">{textoContador}</span>
					{/if}
				</a>
			{/if}

			<button
				bind:this={botao}
				type="button"
				class="menu-botao"
				aria-expanded={aberto}
				aria-controls="menu-principal"
				onclick={() => (aberto = !aberto)}
			>
				<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
					{#if aberto}
						<path d="M6 6l12 12M18 6L6 18" />
					{:else}
						<path d="M4 7h16M4 12h16M4 17h16" />
					{/if}
				</svg>
				Menu
			</button>
		</div>

		<nav id="menu-principal" class="menu" class:aberto aria-label="Navegação principal">
			{#each paginas as { rota, nome } (rota)}
				<a href={rota} aria-current={page.route.id === rota ? 'page' : undefined}>
					{nome}
				</a>
			{/each}

			{#if data.usuario}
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
	.acoes {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-left: auto;
	}

	.sino {
		position: relative;
		display: inline-flex;
		justify-content: center;
		align-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 0.65rem;
		color: var(--texto);
	}

	.sino:hover,
	.sino[aria-current='page'] {
		background: #eaf0ff;
		color: var(--azul);
	}

	.contador {
		position: absolute;
		top: 0.2rem;
		right: 0.05rem;
		min-width: 1.15rem;
		padding: 0 0.3rem;
		border-radius: 1rem;
		background: var(--azul);
		color: var(--papel);
		font-size: 0.72rem;
		font-weight: 700;
		line-height: 1.15rem;
		text-align: center;
	}

	/* escondido até o JS carregar (ver .js abaixo) */
	.menu-botao {
		display: none;
		align-items: center;
		gap: 0.4rem;
		min-height: 2.75rem;
		padding: 0 0.8rem;
		border: 1px solid var(--borda);
		border-radius: 0.65rem;
		background: var(--papel);
		color: var(--texto);
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}

	.menu-botao:hover {
		border-color: var(--azul);
		color: var(--azul);
	}

	nav.menu {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: clamp(0.75rem, 3vw, 1.75rem);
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

	@media (min-width: 861px) {
		nav.menu {
			order: 2;
			margin-left: auto;
		}

		.acoes {
			order: 3;
			margin-left: 0;
		}
	}

	@media (max-width: 860px) {
		.cabecalho.js .menu-botao {
			display: inline-flex;
		}

		.cabecalho.js nav.menu:not(.aberto) {
			display: none;
		}

		nav.menu {
			order: 3;
			flex-basis: 100%;
			flex-direction: column;
			align-items: stretch;
			gap: 0;
			padding-bottom: 0.6rem;
		}

		nav.menu a,
		nav.menu .sair {
			display: block;
			width: 100%;
			padding: 0.85rem 0.25rem;
			border-top: 1px solid var(--borda);
			border-bottom: 0;
			font-size: 1rem;
			text-align: left;
		}

		nav.menu a[aria-current='page'] {
			border-top-color: var(--borda);
			box-shadow: inset 3px 0 0 var(--azul);
			padding-left: 0.75rem;
		}
	}
</style>
