<script lang="ts">
	import { categorias, limites, type DadosItem, type ErrosItem, type Local } from '#lib/avisos.js';

	// Usado em /registrar e em /mural/[id]/editar
	type Props = {
		locais: Local[];
		valores?: Partial<DadosItem>;
		erros?: ErrosItem;
		action?: string;
		fotoAtual?: string; // só na edição, quando o item tem foto
		rotuloBotao: string;
	};

	let { locais, valores, erros, action, fotoAtual, rotuloBotao }: Props = $props();

	// controla o que aparece na tela; o servidor valida tudo de novo.
	// $derived pode ser alterado pelo usuário e volta ao valor da prop quando ela muda
	let tipo = $derived(valores?.tipo ?? '');
	let sensivel = $derived(valores?.sensivel ?? false);
</script>

<form method="POST" {action} enctype="multipart/form-data" class="formulario">
	<fieldset class:invalido={Boolean(erros?.tipo)} aria-describedby={erros?.tipo ? 'erro-tipo' : undefined}>
		<legend>Situação</legend>
		<div class="opcoes">
			<label>
				<input type="radio" name="tipo" value="perdido" bind:group={tipo} required />
				Perdi um item
			</label>
			<label>
				<input type="radio" name="tipo" value="encontrado" bind:group={tipo} required />
				Encontrei um item
			</label>
		</div>
		{#if erros?.tipo}
			<p class="mensagem-erro" id="erro-tipo">{erros.tipo}</p>
		{/if}
	</fieldset>

	<div class="campo">
		<label for="nome">Nome do item</label>
		<input
			id="nome"
			name="nome"
			aria-invalid={erros?.nome ? true : undefined}
			value={valores?.nome ?? ''}
			placeholder="Ex.: Garrafa azul"
			minlength={limites.nome.min}
			maxlength={limites.nome.max}
			required
		/>
		{#if erros?.nome}<p class="mensagem-erro">{erros.nome}</p>{/if}
	</div>

	<div class="campo">
		<label for="categoria">Categoria</label>
		<select id="categoria" name="categoria" aria-invalid={erros?.categoria ? true : undefined} required>
			<option value="" selected={!valores?.categoria}>Escolha...</option>
			{#each Object.entries(categorias) as [valor, nome] (valor)}
				<option value={valor} selected={valores?.categoria === valor}>{nome}</option>
			{/each}
		</select>
		{#if erros?.categoria}<p class="mensagem-erro">{erros.categoria}</p>{/if}
	</div>

	<div class="lado-a-lado">
		<div class="campo">
			<label for="localId">Local</label>
			<select id="localId" name="localId" aria-invalid={erros?.localId ? true : undefined} required>
				<option value="" selected={!valores?.localId}>Escolha...</option>
				{#each locais as local (local.id)}
					<option value={local.id} selected={String(valores?.localId) === String(local.id)}>{local.nome}</option>
				{/each}
			</select>
			{#if erros?.localId}<p class="mensagem-erro">{erros.localId}</p>{/if}
		</div>

		<div class="campo">
			<label for="localDetalhe">Ponto de referência <span class="opcional">(opcional)</span></label>
			<input
				id="localDetalhe"
				name="localDetalhe"
				aria-invalid={erros?.localDetalhe ? true : undefined}
				value={valores?.localDetalhe ?? ''}
				placeholder="Ex.: 2º andar, perto da janela"
				maxlength={limites.localDetalhe.max}
			/>
			{#if erros?.localDetalhe}<p class="mensagem-erro">{erros.localDetalhe}</p>{/if}
		</div>
	</div>

	<div class="campo">
		<label for="descricao">Descrição</label>
		<p class="ajuda" id="ajuda-descricao">Use de 10 a 240 caracteres.</p>
		<textarea
			id="descricao"
			name="descricao"
			aria-invalid={erros?.descricao ? true : undefined}
			aria-describedby="ajuda-descricao"
			value={valores?.descricao ?? ''}
			rows="3"
			minlength={limites.descricao.min}
			maxlength={limites.descricao.max}
			required
		></textarea>
		{#if erros?.descricao}<p class="mensagem-erro">{erros.descricao}</p>{/if}
	</div>

	{#if tipo === 'encontrado'}
		<div class="campo">
			<label class="marcar">
				<input type="checkbox" name="sensivel" value="sim" bind:checked={sensivel} />
				Item sensível (documento, cartão, celular...)
			</label>
			<p class="ajuda">A foto fica escondida e quem disser que é o dono precisa responder uma pergunta.</p>
		</div>

		{#if sensivel}
			<div class="campo">
				<label for="pergunta">Pergunta para o dono</label>
				<input
					id="pergunta"
					name="pergunta"
					aria-invalid={erros?.pergunta ? true : undefined}
					value={valores?.pergunta ?? ''}
					placeholder="Ex.: Qual o adesivo que tem na capinha?"
					minlength={limites.pergunta.min}
					maxlength={limites.pergunta.max}
					required
				/>
				<p class="ajuda">Algo que só o dono sabe e que não aparece na descrição.</p>
				{#if erros?.pergunta}<p class="mensagem-erro">{erros.pergunta}</p>{/if}
			</div>
		{/if}
	{/if}

	<div class="campo">
		<label for="foto">
			{fotoAtual ? 'Trocar foto' : 'Foto do item'} <span class="opcional">(opcional)</span>
		</label>
		<p class="ajuda" id="ajuda-foto">JPG, PNG ou WebP, até 3 MB. A localização gravada na foto é apagada.</p>
		{#if fotoAtual}
			<div class="foto-atual">
				<img src={fotoAtual} alt="Foto atual do item" width="112" height="84" />
				<label class="marcar">
					<input type="checkbox" name="removerFoto" value="sim" />
					Remover a foto atual
				</label>
			</div>
		{/if}
		<input
			id="foto"
			name="foto"
			type="file"
			accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
			aria-invalid={erros?.foto ? true : undefined}
			aria-describedby="ajuda-foto"
		/>
		{#if erros?.foto}<p class="mensagem-erro">{erros.foto}</p>{/if}
	</div>

	<button class="botao" type="submit">
		{rotuloBotao} <span aria-hidden="true">↗</span>
	</button>
</form>

<style>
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

	.invalido .opcoes label {
		border-color: #ac2d27;
	}

	.lado-a-lado {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 0.95rem;
	}

	.marcar {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 650;
		cursor: pointer;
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

	.foto-atual {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
		margin-block: 0.2rem 0.4rem;
	}

	.foto-atual img {
		display: block;
		object-fit: cover;
		border: 1px solid var(--borda);
		border-radius: 0.5rem;
	}

	.opcional {
		color: var(--suave);
		font-weight: 400;
	}
</style>
