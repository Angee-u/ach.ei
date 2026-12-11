<script lang="ts">
	import type { TipoItem } from '#lib/avisos.js';

	type Parecido = { id: number; nome: string; local: string; tipo: TipoItem };
	let { itens, titulo }: { itens: Parecido[]; titulo: string } = $props();
</script>

{#if itens.length}
	<section class="parecidos" aria-label={titulo}>
		<h2>{titulo}</h2>
		<ul>
			{#each itens as item (item.id)}
				<li>
					<span class="etiqueta" class:perdido={item.tipo === 'perdido'}>
						{item.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
					</span>
					<a href={'/mural/' + item.id}>{item.nome}</a>
					<span class="local">· {item.local}</span>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.parecidos {
		margin-top: 1.2rem;
		padding: 0.9rem 1rem;
		border: 1px dashed var(--azul);
		border-radius: 0.7rem;
		background: #f6f8ff;
	}

	h2 {
		font-size: 1rem;
		line-height: 1.3;
	}

	ul {
		display: grid;
		gap: 0.4rem;
		margin: 0.6rem 0 0;
		padding: 0;
		list-style: none;
	}

	.local {
		color: var(--suave);
		font-size: 0.9rem;
	}
</style>
