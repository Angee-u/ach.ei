<script lang="ts">
	import { formatarData } from '#lib/formato.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const nomesAcao: Record<string, string> = {
		item_criado: 'publicou',
		item_editado: 'editou',
		item_excluido: 'excluiu',
		item_devolvido: 'marcou como devolvido',
		item_reaberto: 'reabriu',
		contato_aceito: 'aceitou contato',
		contato_recusado: 'recusou contato',
		denuncia_descartada: 'descartou denúncias',
		item_removido_moderacao: 'removeu (moderação)'
	};

	function confirmarRemocao(evento: SubmitEvent) {
		if (!confirm('Remover este aviso? O autor será notificado.')) evento.preventDefault();
	}
</script>

<svelte:head>
	<title>Moderação | Ach.ei</title>
</svelte:head>

<div class="titulo-pagina">
	<div>
		<h1>Moderação</h1>
		<p class="introducao">Avisos com 3 denúncias saem do mural até serem analisados aqui.</p>
	</div>
</div>

<section>
	<h2>Denúncias pendentes</h2>
	{#if data.denuncias.length === 0}
		<p class="ajuda">Nenhuma denúncia pendente.</p>
	{:else}
		<ul class="grade">
			{#each data.denuncias as denuncia (denuncia.itemId)}
				<li class="cartao">
					<p>
						<a href={'/mural/' + denuncia.itemId}>{denuncia.item}</a>
						<span class="etiqueta perdido">{denuncia.total} denúncia(s)</span>
					</p>
					<p class="ajuda">Autor: {denuncia.autor}</p>
					<ul>
						{#each denuncia.motivos as motivo, indice (indice)}<li>{motivo}</li>{/each}
					</ul>
					<div class="acoes">
						<form method="POST" action="?/remover" onsubmit={confirmarRemocao}>
							<input type="hidden" name="item" value={denuncia.itemId} />
							<button class="botao-secundario botao-perigo" type="submit">Remover aviso</button>
						</form>
						<form method="POST" action="?/descartar">
							<input type="hidden" name="item" value={denuncia.itemId} />
							<button class="botao-secundario" type="submit">Manter e descartar</button>
						</form>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<section>
	<h2>Auditoria (últimas 100 ações)</h2>
	<table>
		<thead>
			<tr><th>Data</th><th>Usuário</th><th>Ação</th><th>Item</th><th>Detalhe</th></tr>
		</thead>
		<tbody>
			{#each data.auditoria as linha (linha.id)}
				<tr>
					<td>{formatarData(linha.criadoEm)}</td>
					<td>{linha.usuario ?? '(conta excluída)'}</td>
					<td>{nomesAcao[linha.acao] ?? linha.acao}</td>
					<td>#{linha.itemId}</td>
					<td>{linha.detalhe}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>

<style>
	section {
		margin-bottom: 2.5rem;
	}

	h2 {
		margin-bottom: 0.9rem;
		font-size: 1.35rem;
	}

	.grade {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
		gap: 0.9rem;
		padding: 0;
		list-style: none;
	}

	.acoes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		background: var(--papel);
		font-size: 0.9rem;
	}

	th, td {
		padding: 0.45rem 0.6rem;
		border-bottom: 1px solid var(--borda);
		text-align: left;
	}
</style>
