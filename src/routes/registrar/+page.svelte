<script lang="ts">
	import FormularioAviso from '#lib/components/FormularioAviso.svelte';
	import ListaParecidos from '#lib/components/ListaParecidos.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Registrar item | Ach.ei</title>
</svelte:head>

<section class="registro">
	<div class="orientacao">
		<h1>Registrar item</h1>
		<p>Informe o local e inclua detalhes que ajudem a reconhecer o objeto.</p>
	</div>

	<div class="ficha">
		{#if form?.publicado}
			<div class="feedback" role="status">
				<strong>Registro publicado!</strong>
				<p>O item <strong>{form.publicado}</strong> já aparece no mural.</p>
				<a href={'/mural/' + form.id}>Ver o aviso ↗</a>
			</div>
			<ListaParecidos itens={form.parecidos} titulo="Talvez seja um destes" />
		{:else if form?.erros}
			<div class="feedback erro" role="alert">
				{#if form.limite}
					<p>Você publicou muitos itens na última hora. Tente de novo mais tarde.</p>
				{:else}
					<p>Revise os campos destacados.</p>
				{/if}
				{#if form.reanexarFoto}
					<p>Selecione a foto novamente antes de publicar.</p>
				{/if}
			</div>
		{/if}

		{#if !form?.publicado}
			<FormularioAviso
				locais={data.locais}
				valores={form?.valores}
				erros={form?.erros}
				rotuloBotao="Publicar no mural"
			/>
		{:else}
			<p class="rodape-ficha"><a href="/registrar">Registrar outro item</a></p>
		{/if}
	</div>
</section>
