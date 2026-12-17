<script lang="ts">
	import { page } from '$app/state';
	import CampoSenha from '#lib/components/CampoSenha.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();

	const volta = $derived(page.url.searchParams.get('volta'));
	const linkCadastro = $derived('/cadastro' + (volta ? '?volta=' + encodeURIComponent(volta) : ''));
</script>

<svelte:head>
	<title>Entrar | Ach.ei</title>
</svelte:head>

<section class="registro">
	<div class="orientacao">
		<h1>Entrar</h1>
		<p>Entre para publicar itens, pedir contato e receber alertas.</p>
	</div>

	<div class="ficha">
		{#if form?.erro}
			<div class="feedback erro" role="alert"><p>{form.erro}</p></div>
		{/if}

		<form method="POST" class="formulario">
			<div class="campo">
				<label for="email">E-mail</label>
				<input id="email" name="email" type="email" autocomplete="email" value={form?.email ?? ''} required />
			</div>
			<div class="campo">
				<label for="senha">Senha</label>
				<CampoSenha autocomplete="current-password" />
			</div>
			<button class="botao" type="submit">Entrar</button>
		</form>

		<p class="rodape-ficha">Ainda não tem conta? <a href={linkCadastro}>Criar conta</a></p>
	</div>
</section>
