<script lang="ts">
	import type { TipoItem } from '#lib/avisos.js';

	type Parecido = { id: number; nome: string; local: string; tipo: TipoItem };
	let { itens, titulo }: { itens: Parecido[]; titulo: string } = $props();
</script>

{#if itens.length}
	<section class="parecidos" aria-labelledby="titulo-parecidos">
		<h2 id="titulo-parecidos">
			<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<circle cx="11" cy="11" r="7" />
				<path d="M20 20l-3.5-3.5" />
			</svg>
			{titulo}
			<span class="total">{itens.length}</span>
		</h2>
		<ul>
			{#each itens as item (item.id)}
				<li>
					<a href={'/mural/' + item.id}>
						<span class="etiqueta" class:perdido={item.tipo === 'perdido'} class:encontrado={item.tipo === 'encontrado'}>
							{item.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
						</span>
						<span class="nome">{item.nome}</span>
						<span class="local">{item.local}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.parecidos {
		padding: 1rem 1.1rem;
		border: 2px solid var(--lima);
		border-radius: 1rem;
		background: var(--papel);
	}

	h2 {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 1.1rem;
		line-height: 1.25;
	}

	/* a lima só serve de fundo, com texto escuro */
	.total {
		margin-left: auto;
		padding: 0.1rem 0.55rem;
		border-radius: 1rem;
		background: var(--lima);
		color: var(--texto);
		font-size: 0.85rem;
	}

	ul {
		display: grid;
		gap: 0.5rem;
		margin: 0.8rem 0 0;
		padding: 0;
		list-style: none;
	}

	a {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 0.1rem 0.6rem;
		padding: 0.65rem 0.75rem;
		border: 1px solid var(--borda);
		border-radius: 0.7rem;
		color: var(--texto);
		text-decoration: none;
	}

	a:hover {
		border-color: var(--azul);
		background: #f6f8ff;
	}

	.nome {
		font-weight: 700;
	}

	.local {
		grid-column: 2;
		color: var(--suave);
		font-size: 0.9rem;
	}
</style>
