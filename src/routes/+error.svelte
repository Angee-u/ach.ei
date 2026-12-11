<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status === 404 ? 'Página não encontrada' : 'Erro'} | Ach.ei</title>
</svelte:head>

<div class="titulo-pagina">
	<div>
		<h1>{page.status === 404 ? 'Não encontrado' : 'Algo deu errado'}</h1>
		<p class="introducao">
			{#if page.status === 404}
				{page.error?.message === 'Not Found' ? 'Esta página não existe.' : page.error?.message}
			{:else}
				Não foi possível concluir a solicitação. Tente novamente em instantes.
			{/if}
		</p>
	</div>
	<a class="botao" href={resolve('/mural')}>Voltar ao mural</a>
</div>
