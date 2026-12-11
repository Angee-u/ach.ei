import sharp from 'sharp';

export type FotoItem = {
	conteudo: Buffer;
	tipo: 'image/jpeg' | 'image/png' | 'image/webp';
};

const limiteFoto = 3 * 1024 * 1024;

function temAssinatura(bytes: Uint8Array, assinatura: number[], inicio = 0) {
	return assinatura.every((byte, indice) => bytes[inicio + indice] === byte);
}

function detectarTipo(bytes: Uint8Array): FotoItem['tipo'] | undefined {
	if (temAssinatura(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg';
	if (temAssinatura(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
		return 'image/png';
	}
	// Em WebP, o identificador RIFF fica antes do tamanho do arquivo e da marca WEBP.
	if (
		temAssinatura(bytes, [0x52, 0x49, 0x46, 0x46]) &&
		temAssinatura(bytes, [0x57, 0x45, 0x42, 0x50], 8)
	) {
		return 'image/webp';
	}
}

// Gera a imagem de novo do zero. Isso apaga o EXIF (que pode ter o GPS de onde a foto
// foi tirada), aplica a rotação do celular e diminui fotos muito grandes.
async function limparImagem(conteudo: Buffer, tipo: FotoItem['tipo']) {
	let imagem = sharp(conteudo).rotate().resize({
		width: 1600,
		height: 1600,
		fit: 'inside',
		withoutEnlargement: true
	});

	if (tipo === 'image/jpeg') imagem = imagem.jpeg({ quality: 82 });
	else if (tipo === 'image/png') imagem = imagem.png();
	else imagem = imagem.webp({ quality: 80 });

	return imagem.toBuffer();
}

export async function lerFoto(
	arquivo: FormDataEntryValue | null
): Promise<{ foto?: FotoItem; erro?: string }> {
	if (arquivo === null || (typeof arquivo !== 'string' && !arquivo.name && !arquivo.size)) {
		return {};
	}
	if (typeof arquivo === 'string' || arquivo.size === 0) {
		return { erro: 'Escolha uma foto válida.' };
	}
	if (arquivo.size > limiteFoto) {
		return { erro: 'A foto deve ter até 3 MB.' };
	}

	const original = Buffer.from(await arquivo.arrayBuffer());
	const tipo = detectarTipo(original);
	if (!tipo) {
		return { erro: 'Escolha uma imagem JPG, PNG ou WebP.' };
	}

	try {
		return { foto: { conteudo: await limparImagem(original, tipo), tipo } };
	} catch {
		// assinatura certa mas arquivo corrompido
		return { erro: 'Não foi possível abrir essa imagem. Tente outra.' };
	}
}
