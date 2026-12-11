// Limite simples de tentativas por chave (ex.: "login:ip:email").
// Fica em memória: zera se o servidor reiniciar e não funciona com mais de um processo.

const tentativas = new Map<string, number[]>();

export function passouDoLimite(chave: string, maximo: number, minutos: number) {
	const agora = Date.now();
	const janela = minutos * 60 * 1000;
	const recentes = (tentativas.get(chave) ?? []).filter((hora) => agora - hora < janela);

	if (recentes.length >= maximo) {
		tentativas.set(chave, recentes);
		return true;
	}

	recentes.push(agora);
	tentativas.set(chave, recentes);

	// faxina de vez em quando pra memória não crescer sem parar
	if (tentativas.size > 10_000) {
		for (const [outra, horas] of tentativas) {
			if (horas.every((hora) => agora - hora >= janela)) tentativas.delete(outra);
		}
	}
	return false;
}

export function limparTentativas(chave: string) {
	tentativas.delete(chave);
}
