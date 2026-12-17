<script lang="ts">
	import { page } from '$app/state';
	import { formatarData } from '#lib/formato.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const pendentes = $derived(data.recebidos.filter((contato) => contato.status === 'pendente').length);
	const nomesStatus = { pendente: 'Aguardando resposta', aceito: 'Aceito', recusado: 'Recusado' };
</script>

<svelte:head>
	<title>Meus registros | Ach.ei</title>
</svelte:head>

<div class="titulo-pagina">
	<div>
		<h1>Meus registros</h1>
		<p class="introducao">Seus avisos e os pedidos de contato.</p>
	</div>
	<a class="botao" href="/registrar">Registrar item <span aria-hidden="true">+</span></a>
</div>

{#if page.url.searchParams.has('excluido')}
	<p class="feedback" role="status">Aviso excluído.</p>
{/if}
{#if form?.erro}
	<p class="feedback erro" role="alert">{form.erro}</p>
{/if}

<section>
	<h2>Pedidos recebidos {#if pendentes}<span class="etiqueta">{pendentes} novo(s)</span>{/if}</h2>
	{#if data.recebidos.length === 0}
		<p class="vazio">Ninguém pediu contato ainda.</p>
	{:else}
		<ul class="grade">
			{#each data.recebidos as contato (contato.id)}
				<li class="cartao">
					<p><strong>{contato.pessoa}</strong> sobre <a href={'/mural/' + contato.itemId}>{contato.item}</a></p>
					<p class="mensagem">"{contato.mensagem}"</p>
					{#if contato.pergunta}
						<p class="ajuda">Pergunta: {contato.pergunta}</p>
						<p>Resposta: <strong>{contato.resposta}</strong></p>
					{/if}

					{#if contato.status === 'pendente'}
						<div class="acoes">
							<form method="POST" action="?/aceitar">
								<input type="hidden" name="contato" value={contato.id} />
								<button class="botao" type="submit">Aceitar</button>
							</form>
							<form method="POST" action="?/recusar">
								<input type="hidden" name="contato" value={contato.id} />
								<button class="botao-secundario botao-perigo" type="submit">Recusar</button>
							</form>
						</div>
					{:else}
						<p class="ajuda">{nomesStatus[contato.status]}</p>
						{#if contato.email}<p>E-mail: <a href={'mailto:' + contato.email}>{contato.email}</a></p>{/if}
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<section>
	<h2>Meus avisos</h2>
	{#if data.itens.length === 0}
		<p class="vazio">Você ainda não publicou nada.</p>
	{:else}
		<ul class="grade">
			{#each data.itens as item (item.id)}
				<li class="cartao">
					<span class="etiqueta" class:perdido={item.tipo === 'perdido'} class:encontrado={item.tipo === 'encontrado'}>
						{item.tipo === 'perdido' ? 'Perdido' : 'Encontrado'}
					</span>
					{#if item.status === 'devolvido'}
						<span class="etiqueta devolvido">Devolvido</span>
					{:else if item.expirado}
						<span class="etiqueta vencido">Vencido</span>
					{/if}
					<h3><a href={'/mural/' + item.id}>{item.nome}</a></h3>
					<p class="ajuda">
						{#if item.status === 'devolvido' && item.devolvidoEm}
							Devolvido em {formatarData(item.devolvidoEm)}
						{:else if item.expirado}
							Venceu em {formatarData(item.expiraEm)} e saiu do mural
						{:else}
							No mural até {formatarData(item.expiraEm)}
						{/if}
						{#if item.pedidosPendentes}· {item.pedidosPendentes} pedido(s) aguardando{/if}
					</p>

					<div class="acoes">
						{#if item.status === 'aberto'}
							<form method="POST" action="?/devolvido">
								<input type="hidden" name="id" value={item.id} />
								<button class="botao" type="submit">Marcar como devolvido</button>
							</form>
							<form method="POST" action="?/renovar">
								<input type="hidden" name="id" value={item.id} />
								<button class="botao-secundario" type="submit">Renovar por 60 dias</button>
							</form>
						{:else}
							<form method="POST" action="?/reabrir">
								<input type="hidden" name="id" value={item.id} />
								<button class="botao-secundario" type="submit">Reabrir</button>
							</form>
						{/if}
						<a class="botao-secundario" href={'/mural/' + item.id + '/editar'}>Editar</a>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<section>
	<h2>Pedidos que eu enviei</h2>
	{#if data.enviados.length === 0}
		<p class="vazio">Você ainda não pediu contato em nenhum aviso.</p>
	{:else}
		<ul class="grade">
			{#each data.enviados as contato (contato.id)}
				<li class="cartao">
					<p><a href={'/mural/' + contato.itemId}>{contato.item}</a> · publicado por {contato.pessoa}</p>
					<p class="ajuda">{nomesStatus[contato.status]}</p>
					{#if contato.email}<p>E-mail: <a href={'mailto:' + contato.email}>{contato.email}</a></p>{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	section {
		margin-bottom: 2.5rem;
	}

	section h2 {
		margin-bottom: 0.9rem;
		font-size: 1.35rem;
	}

	.grade {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		gap: 0.9rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	h3 {
		margin: 0.5rem 0 0.2rem;
		font-size: 1.1rem;
	}

	.mensagem {
		font-style: italic;
	}

	.acoes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.8rem;
	}

	.vazio {
		color: var(--suave);
	}
</style>
