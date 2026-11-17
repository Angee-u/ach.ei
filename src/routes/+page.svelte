<script lang="ts">
	import { asset, resolve } from '$app/paths';
</script>

<svelte:head>
	<title>Ach.ei | Achados e perdidos</title>
	<meta name="description" content="Mural de achados e perdidos do campus." />
</svelte:head>

<section class="inicio">
	<div class="abertura">
		<h1>Achados e<br />perdidos<span>.</span></h1>
		<p>Consulte o mural do campus ou publique um aviso sobre algo que perdeu ou encontrou.</p>

		<div class="atalhos">
			<a class="botao principal" href={resolve('/mural')}>
				Consultar mural <span aria-hidden="true">→</span>
			</a>
			<a class="botao secundario" href={resolve('/registrar')}>Registrar item</a>
		</div>
	</div>

	<figure>
		<img src={asset('chaveiro.jpg')} alt="" />
		<figcaption>
			<a href="https://unsplash.com/photos/a-bunch-of-keys-sitting-on-top-of-a-wooden-table-PxiAc1aElFQ">
				Foto de Filip Szalbot
			</a>
		</figcaption>
	</figure>
</section>

<style>
	.inicio {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 0.94fr);
		min-height: 34rem;
		margin-block: clamp(1.4rem, 4vw, 3rem);
		overflow: hidden;
		border-radius: 1.7rem;
		background: var(--azul);
		color: white;
	}

	.abertura {
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding: clamp(2rem, 5vw, 4rem);
	}

	h1 {
		font-size: clamp(4.25rem, 9vw, 8rem);
		line-height: 0.86;
	}

	h1 span {
		color: var(--lima);
	}

	p {
		max-width: 34ch;
		margin: 1.5rem 0 0;
		color: #f0f2ff;
		font-size: 1.07rem;
	}

	.atalhos {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
		margin-top: 1.75rem;
	}

	.principal {
		background: var(--lima);
		color: #18202b;
	}

	.principal:hover {
		background: #efffae;
	}

	.secundario {
		border-color: #b9c1ff;
		background: transparent;
	}

	.inicio :focus-visible {
		outline-color: var(--lima);
	}

	figure {
		position: relative;
		isolation: isolate;
		min-height: 17rem;
		margin: 0;
		background: #6b7af1;
	}

	img {
		display: block;
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		mix-blend-mode: luminosity;
	}

	figcaption {
		position: absolute;
		right: 1rem;
		bottom: 1rem;
		font-size: 0.75rem;
	}

	figcaption a {
		display: inline-block;
		padding: 0.24rem 0.55rem;
		border-radius: 0.3rem;
		background: #151b36;
		color: white;
	}

	@media (max-width: 730px) {
		.inicio {
			grid-template-columns: 1fr;
			min-height: auto;
			border-radius: 1.1rem;
		}

		h1 {
			font-size: clamp(3.5rem, 13vw, 6rem);
		}

		figure {
			min-height: clamp(13rem, 50vw, 20rem);
		}
	}

	@media (max-width: 380px) {
		.abertura {
			padding-inline: 1.25rem;
		}
	}
</style>
