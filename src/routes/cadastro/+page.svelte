<script lang="ts">
	import { resolve } from '$app/paths';
	import CampoSenha from '#lib/components/CampoSenha.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head>
	<title>Criar conta | Ach.ei</title>
</svelte:head>

<section class="registro">
	<div class="orientacao">
		<h1>Criar conta</h1>
		<p>Seu e-mail só é mostrado para quem você aceitar como contato.</p>
	</div>

	<div class="ficha">
		<form method="POST" class="formulario">
			<div class="campo">
				<label for="nome">Nome</label>
				<input id="nome" name="nome" autocomplete="name" value={form?.nome ?? ''} required />
				{#if form?.erros?.nome}<p class="mensagem-erro">{form.erros.nome}</p>{/if}
			</div>
			<div class="campo">
				<label for="email">E-mail</label>
				<input id="email" name="email" type="email" autocomplete="email" value={form?.email ?? ''} required />
				{#if form?.erros?.email}<p class="mensagem-erro">{form.erros.email}</p>{/if}
			</div>
			<div class="campo">
				<label for="senha">Senha</label>
				<CampoSenha autocomplete="new-password" minlength={8} />
				<p class="ajuda">Pelo menos 8 caracteres.</p>
				{#if form?.erros?.senha}<p class="mensagem-erro">{form.erros.senha}</p>{/if}
			</div>
			<button class="botao" type="submit">Criar conta</button>
		</form>

		<p class="rodape-ficha">Já tem conta? <a href={resolve('/entrar')}>Entrar</a></p>
	</div>
</section>
