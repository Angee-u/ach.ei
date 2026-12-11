<script lang="ts">
	import FormularioAviso from '#lib/components/FormularioAviso.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const id = $derived(String(data.item.id));

	function confirmarExclusao(evento: SubmitEvent) {
		if (!confirm(`Excluir "${data.item.nome}"? Não dá para desfazer.`)) {
			evento.preventDefault();
		}
	}
</script>

<svelte:head>
	<title>Editar aviso | Ach.ei</title>
</svelte:head>

<section class="registro">
	<div class="orientacao">
		<h1>Editar aviso</h1>
		<p>Corrija os dados do item. Se ele já voltou para o dono, marque como devolvido em Meus registros.</p>
	</div>

	<div class="ficha">
		{#if form?.erros}
			<div class="feedback erro" role="alert">
				<p>Revise os campos destacados.</p>
				{#if form.reanexarFoto}
					<p>Selecione a nova foto novamente antes de salvar.</p>
				{/if}
			</div>
		{/if}

		<FormularioAviso
			locais={data.locais}
			action="?/salvar"
			valores={form?.valores ?? data.item}
			erros={form?.erros}
			fotoAtual={data.item.temFoto ? '/mural/' + id + '/foto' : undefined}
			rotuloBotao="Salvar alterações"
		/>

		<div class="acoes">
			<a href={'/mural/' + id}>Cancelar</a>
			<form method="POST" action="?/excluir" onsubmit={confirmarExclusao}>
				<button class="excluir" type="submit">Excluir aviso</button>
			</form>
		</div>
	</div>
</section>

<style>
	.acoes {
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 1.25rem;
		padding-top: 1rem;
		border-top: 1px solid var(--borda);
	}

	.excluir {
		padding: 0.5rem 0.8rem;
		border: 1px solid #ac2d27;
		border-radius: 0.55rem;
		background: var(--papel);
		color: #802520;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	.excluir:hover {
		background: #fff0ef;
	}
</style>
