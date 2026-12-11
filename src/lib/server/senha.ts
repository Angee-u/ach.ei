// Hash de senha com scrypt, que já vem no Node (não precisa de pacote).
// Formato salvo: scrypt$salt$hash, os dois em base64.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (senha: string, salt: Buffer, tamanho: number) => Promise<Buffer>;

export async function gerarHash(senha: string) {
	const salt = randomBytes(16);
	const hash = await scryptAsync(senha, salt, 64);
	return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export async function conferirSenha(senha: string, salvo: string) {
	const [algoritmo, salt, hash] = salvo.split('$');
	if (algoritmo !== 'scrypt' || !salt || !hash) return false;

	const esperado = Buffer.from(hash, 'base64');
	const calculado = await scryptAsync(senha, Buffer.from(salt, 'base64'), esperado.length);
	// comparação em tempo constante, pra não vazar informação pelo tempo de resposta
	return timingSafeEqual(calculado, esperado);
}
