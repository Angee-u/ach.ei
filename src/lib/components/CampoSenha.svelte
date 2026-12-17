<script lang="ts">
	let {
		autocomplete,
		minlength
	}: { autocomplete: 'current-password' | 'new-password'; minlength?: number } = $props();

	// sem JavaScript o campo continua funcionando e o botão nem aparece
	let js = $state(false);
	let visivel = $state(false);

	$effect(() => {
		js = true;
	});
</script>

<div class="senha" class:js>
	<input id="senha" name="senha" type={visivel ? 'text' : 'password'} {autocomplete} {minlength} required />
	<button type="button" class="ver" aria-controls="senha" onclick={() => (visivel = !visivel)}>
		{visivel ? 'Ocultar' : 'Mostrar'}
	</button>
</div>

<style>
	.senha {
		position: relative;
	}

	.ver {
		display: none;
	}

	.senha.js input {
		padding-right: 5.5rem;
	}

	.senha.js .ver {
		position: absolute;
		top: 50%;
		right: 0.35rem;
		display: block;
		min-height: 2.25rem;
		padding: 0 0.7rem;
		border: 0;
		border-radius: 0.5rem;
		background: none;
		color: var(--azul);
		font: inherit;
		font-size: 0.88rem;
		font-weight: 650;
		cursor: pointer;
		transform: translateY(-50%);
	}

	.senha.js .ver:hover {
		background: #eaf0ff;
	}
</style>
