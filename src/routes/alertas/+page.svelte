<script lang="ts">
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Alertas | Ach.ei</title>
</svelte:head>

<section class="registro">
	<div class="orientacao">
		<h1>Alertas</h1>
		<p>Perdeu alguma coisa? Cadastre uma palavra e avisamos quando alguém encontrar algo parecido.</p>
	</div>

	<div class="ficha">
		{#if form?.criado}
			<p class="feedback" role="status">Alerta "{form.criado}" criado.</p>
		{/if}

		<form method="POST" action="?/criar" class="formulario">
			<div class="campo">
				<label for="termo">Me avise quando encontrarem</label>
				<input id="termo" name="termo" placeholder="Ex.: fone, carteira, garrafa azul" minlength="3" maxlength="40"
					value={form?.erro ? form.termo : ''} required />
				<p class="ajuda">Você recebe uma notificação e um e-mail. Até {data.maximo} alertas.</p>
				{#if form?.erro}<p class="mensagem-erro">{form.erro}</p>{/if}
			</div>
			<button class="botao" type="submit">Criar alerta</button>
		</form>

		{#if data.alertas.length}
			<ul class="alertas">
				{#each data.alertas as alerta (alerta.id)}
					<li>
						<span>{alerta.termo}</span>
						<form method="POST" action="?/excluir">
							<input type="hidden" name="id" value={alerta.id} />
							<button class="botao-secundario botao-perigo" type="submit" aria-label={'Excluir alerta ' + alerta.termo}>
								Excluir
							</button>
						</form>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.alertas {
		display: grid;
		gap: 0.5rem;
		margin: 1.5rem 0 0;
		padding: 1rem 0 0;
		border-top: 1px solid var(--borda);
		list-style: none;
	}

	.alertas li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
	}
</style>
