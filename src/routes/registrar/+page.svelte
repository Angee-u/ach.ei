<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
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
				<a href={resolve('/mural') + '#item-' + form.id}>Ver item no mural ↗</a>
			</div>
		{:else if form?.erros}
			<div class="feedback erro" role="alert">
				<p>Revise os campos destacados.</p>
				{#if form.reanexarFoto}
					<p>Selecione a foto novamente antes de publicar.</p>
				{/if}
			</div>
		{/if}

		<form method="POST" enctype="multipart/form-data">
			<fieldset
				class:invalido={Boolean(form?.erros?.tipo)}
				aria-describedby={form?.erros?.tipo ? 'erro-tipo' : undefined}
			>
				<legend>Situação</legend>
				<div class="opcoes">
					<label>
						<input
							type="radio"
							name="tipo"
							value="perdido"
							checked={form?.valores?.tipo === 'perdido'}
							required
						/>
						Perdi um item
					</label>
					<label>
						<input
							type="radio"
							name="tipo"
							value="encontrado"
							checked={form?.valores?.tipo === 'encontrado'}
							required
						/>
						Encontrei um item
					</label>
				</div>
				{#if form?.erros?.tipo}
					<p class="mensagem-erro" id="erro-tipo">{form.erros.tipo}</p>
				{/if}
			</fieldset>

			<div class="campo">
				<label for="nome">Nome do item</label>
				<input
					id="nome"
					name="nome"
					aria-invalid={form?.erros?.nome ? true : undefined}
					aria-describedby={form?.erros?.nome ? 'erro-nome' : undefined}
					value={form?.valores?.nome ?? ''}
					placeholder="Ex.: Garrafa azul"
					minlength="3"
					maxlength="60"
					required
				/>
				{#if form?.erros?.nome}
					<p class="mensagem-erro" id="erro-nome">{form.erros.nome}</p>
				{/if}
			</div>

			<div class="campo">
				<label for="local">Local</label>
				<input
					id="local"
					name="local"
					aria-invalid={form?.erros?.local ? true : undefined}
					aria-describedby={form?.erros?.local ? 'erro-local' : undefined}
					value={form?.valores?.local ?? ''}
					placeholder="Ex.: Biblioteca, 2º andar"
					minlength="3"
					maxlength="80"
					required
				/>
				{#if form?.erros?.local}
					<p class="mensagem-erro" id="erro-local">{form.erros.local}</p>
				{/if}
			</div>

			<div class="campo">
				<label for="descricao">Descrição</label>
				<p class="ajuda" id="ajuda-descricao">
					Use de 10 a 240 caracteres.
				</p>
				<textarea
					id="descricao"
					name="descricao"
					aria-invalid={form?.erros?.descricao ? true : undefined}
					aria-describedby={form?.erros?.descricao ? 'erro-descricao' : 'ajuda-descricao'}
					value={form?.valores?.descricao ?? ''}
					rows="3"
					minlength="10"
					maxlength="240"
					required
				></textarea>
				{#if form?.erros?.descricao}
					<p class="mensagem-erro" id="erro-descricao">{form.erros.descricao}</p>
				{/if}
			</div>

			<div class="campo">
				<label for="foto">Foto do item <span class="opcional">(opcional)</span></label>
				<p class="ajuda" id="ajuda-foto">JPG, PNG ou WebP, até 3 MB. A foto aparece no mural.</p>
				<input
					id="foto"
					name="foto"
					type="file"
					accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
					aria-invalid={form?.erros?.foto ? true : undefined}
					aria-describedby={form?.erros?.foto ? 'ajuda-foto erro-foto' : 'ajuda-foto'}
				/>
				{#if form?.erros?.foto}
					<p class="mensagem-erro" id="erro-foto">{form.erros.foto}</p>
				{/if}
			</div>

			<button class="botao" type="submit">
				Publicar no mural <span aria-hidden="true">↗</span>
			</button>
		</form>
	</div>
</section>

<style>
	.registro {
		display: grid;
		grid-template-columns: minmax(0, 0.75fr) minmax(0, 1.25fr);
		align-items: start;
		gap: clamp(1rem, 3vw, 2.25rem);
		padding-block: clamp(1.4rem, 4vw, 3rem);
	}

	.orientacao {
		padding: clamp(1.45rem, 4vw, 2.5rem);
		border-radius: 1.1rem;
		background: var(--azul);
		color: white;
	}

	.orientacao h1 {
		max-width: 8ch;
	}

	.orientacao p {
		max-width: 27ch;
		margin: 0.85rem 0 0;
		color: #f0f2ff;
	}

	.ficha {
		min-width: 0;
		padding: clamp(1.1rem, 3vw, 1.75rem);
		border: 1px solid var(--borda);
		border-radius: 1.1rem;
		background: var(--papel);
	}

	form {
		display: grid;
		gap: 0.95rem;
	}

	fieldset {
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend, .campo label {
		padding: 0;
		font-weight: 700;
	}

	.opcoes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 10.5rem), 1fr));
		gap: 0.5rem;
		margin-top: 0.35rem;
	}

	.opcoes label {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		min-height: 2.65rem;
		padding: 0.45rem 0.6rem;
		border: 1px solid var(--borda);
		border-radius: 0.55rem;
		font-size: 0.92rem;
		cursor: pointer;
	}

	.opcoes label:has(input:checked) {
		border-color: var(--azul);
		background: #edf0ff;
	}

	input[type='radio'] {
		width: 1.08rem;
		height: 1.08rem;
		margin: 0;
		accent-color: var(--azul);
	}

	.campo {
		display: grid;
		min-width: 0;
		gap: 0.25rem;
	}

	.campo input, textarea {
		width: 100%;
		padding: 0.52rem 0.68rem;
		border: 1px solid #8c95b3;
		border-radius: 0.55rem;
		background: var(--papel);
		color: inherit;
		font: inherit;
	}

	textarea {
		resize: vertical;
	}

	input[type='file'] {
		min-width: 0;
		font-size: 0.9rem;
	}

	input::file-selector-button {
		margin-inline-end: 0.65rem;
		padding: 0.36rem 0.55rem;
		border: 0;
		border-radius: 0.3rem;
		background: #edf0ff;
		color: var(--azul-escuro);
		font: inherit;
		font-weight: 650;
		cursor: pointer;
	}

	.opcional {
		color: var(--suave);
		font-weight: 400;
	}

	.ajuda {
		margin: 0;
		color: var(--suave);
		font-size: 0.88rem;
	}

	button {
		justify-self: start;
	}

	.feedback {
		margin: 0 0 1rem;
		padding: 0.7rem 0.85rem;
		border-radius: 0.55rem;
		border-left: 3px solid #4c7426;
		background: #eef7de;
		overflow-wrap: anywhere;
	}

	.feedback p {
		margin: 0.2rem 0;
	}

	.erro {
		border-color: #ac2d27;
		background: #fff0ef;
		color: #802520;
	}

	.campo [aria-invalid='true'], .invalido .opcoes label {
		border-color: #ac2d27;
	}

	.mensagem-erro {
		margin: 0.2rem 0 0;
		color: #802520;
		font-size: 0.9rem;
		font-weight: 650;
	}

	@media (max-width: 735px) {
		.registro {
			grid-template-columns: 1fr;
		}

		.orientacao h1 {
			max-width: none;
		}
	}
</style>
