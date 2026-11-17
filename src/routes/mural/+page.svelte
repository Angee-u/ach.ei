<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Mural | Ach.ei</title>
</svelte:head>

<div class="titulo-pagina">
	<div>
		<h1>Mural de itens</h1>
		<p class="introducao">{data.itens.length} {data.itens.length === 1 ? 'registro' : 'registros'} no mural</p>
	</div>
	<a class="botao" href={resolve('/registrar')}>Registrar item <span aria-hidden="true">+</span></a>
</div>

<div class="colunas cabecalho-lista" aria-hidden="true">
	<span>Situação</span>
	<span>Item</span>
	<span>Local</span>
</div>
<ul class="lista" aria-label="Itens perdidos e encontrados">
	{#each data.itens as item (item.id)}
		<li
			class="colunas"
			class:selecionado={page.url.hash === '#item-' + item.id}
			id={'item-' + item.id}
		>
			<span class:perdido={item.tipo === 'perdido'} class="situacao">
				{item.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
			</span>
			<div>
				<h2>{item.nome}</h2>
				<p class="descricao">{item.descricao}</p>
				{#if item.temFoto}
					{@const foto = resolve('/mural/[id]/foto', { id: String(item.id) })}
					<a href={foto} class="foto" data-sveltekit-reload aria-label={'Abrir foto de ' + item.nome}>
						<img src={foto} alt="" width="112" height="84" loading="lazy" />
					</a>
				{/if}
			</div>
			<p class="local">{item.local}</p>
		</li>
	{/each}
</ul>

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
