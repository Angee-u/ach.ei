export type FotoItem = {
	conteudo: ArrayBuffer;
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

	const conteudo = await arquivo.arrayBuffer();
	const tipo = detectarTipo(new Uint8Array(conteudo));
	if (!tipo) {
		return { erro: 'Escolha uma imagem JPG, PNG ou WebP.' };
	}

	return { foto: { conteudo, tipo } };
}
