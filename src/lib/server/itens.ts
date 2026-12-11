import { diasValidade, type Categoria, type StatusItem, type TipoItem } from '#lib/avisos.js';
import { db } from './db.js';
import type { FotoItem } from './fotos.js';

// Item do jeito que vai para as páginas (sem os bytes da foto)
export type Item = {
	id: number;
	usuarioId: number;
	autor: string;
	tipo: TipoItem;
	categoria: Categoria;
	nome: string;
	localId: number;
	local: string;
	localDetalhe: string;
	descricao: string;
	temFoto: boolean;
	sensivel: boolean;
	pergunta: string | null;
	status: StatusItem;
	expirado: boolean;
	expiraEm: Date;
	criadoEm: Date;
	devolvidoEm: Date | null;
};

// dados já validados (ver validacao.ts)
export type NovoItem = {
	tipo: TipoItem;
	categoria: Categoria;
	nome: string;
	localId: number;
	localDetalhe: string;
	descricao: string;
	sensivel: boolean;
	pergunta: string | null;
};

// só o primeiro nome do autor aparece no site
const colunas = `i.id, i.usuario_id AS "usuarioId", split_part(u.nome, ' ', 1) AS autor,
	i.tipo, i.categoria, i.nome, i.local_id AS "localId", l.nome AS local,
	i.local_detalhe AS "localDetalhe", i.descricao, i.foto IS NOT NULL AS "temFoto",
	i.sensivel, i.pergunta, i.status, i.expira_em < now() AS expirado, i.expira_em AS "expiraEm",
	i.criado_em AS "criadoEm", i.devolvido_em AS "devolvidoEm"`;

const tabelas = `itens i
	JOIN usuarios u ON u.id = i.usuario_id
	JOIN locais l ON l.id = i.local_id`;

// itens com 3 denúncias abertas somem do mural até a moderação olhar
const semDenuncias = `(SELECT count(*) FROM denuncias d WHERE d.item_id = i.id AND NOT d.resolvida) < 3`;

const porPagina = 20;

// "12" -> 12, qualquer outra coisa -> undefined
export function lerId(texto: string | null) {
	return texto && /^[1-9]\d{0,8}$/.test(texto) ? Number(texto) : undefined;
}

export async function listarLocais() {
	const { rows } = await db.query<{ id: number; nome: string }>(
		"SELECT id, nome FROM locais ORDER BY nome = 'Outro', nome"
	);
	return rows;
}

export type Filtros = {
	tipo?: TipoItem;
	categoria?: Categoria;
	localId?: number;
	busca?: string;
	status: StatusItem;
	pagina: number;
};

export async function listarItens(filtros: Filtros) {
	const condicoes = ['i.status = $1', semDenuncias];
	const valores: unknown[] = [filtros.status];

	// avisos vencidos saem do mural, mas o dono ainda vê e pode renovar
	if (filtros.status === 'aberto') condicoes.push('i.expira_em > now()');

	if (filtros.tipo) {
		valores.push(filtros.tipo);
		condicoes.push(`i.tipo = $${valores.length}`);
	}
	if (filtros.categoria) {
		valores.push(filtros.categoria);
		condicoes.push(`i.categoria = $${valores.length}`);
	}
	if (filtros.localId) {
		valores.push(filtros.localId);
		condicoes.push(`i.local_id = $${valores.length}`);
	}
	if (filtros.busca) {
		// escapa % e _ para o texto ser procurado literalmente
		valores.push('%' + filtros.busca.replace(/[\\%_]/g, '\\$&') + '%');
		condicoes.push(
			`unaccent(i.nome || ' ' || i.descricao || ' ' || i.local_detalhe) ILIKE unaccent($${valores.length})`
		);
	}

	// pede um a mais para saber se existe próxima página
	valores.push(porPagina + 1, (filtros.pagina - 1) * porPagina);
	const { rows } = await db.query<Item>(
		`SELECT ${colunas} FROM ${tabelas}
		 WHERE ${condicoes.join(' AND ')}
		 ORDER BY i.criado_em DESC, i.id DESC
		 LIMIT $${valores.length - 1} OFFSET $${valores.length}`,
		valores
	);

	return { itens: rows.slice(0, porPagina), temMais: rows.length > porPagina };
}

export async function buscarItem(id: number) {
	const { rows } = await db.query<Item>(`SELECT ${colunas} FROM ${tabelas} WHERE i.id = $1`, [id]);
	return rows[0];
}

export async function buscarFoto(id: number) {
	const { rows } = await db.query<FotoItem & { sensivel: boolean; usuarioId: number }>(
		`SELECT foto AS conteudo, foto_tipo AS tipo, sensivel, usuario_id AS "usuarioId"
		 FROM itens WHERE id = $1 AND foto IS NOT NULL`,
		[id]
	);
	return rows[0];
}

export async function meusItens(usuarioId: number) {
	const { rows } = await db.query<Item & { pedidosPendentes: number }>(
		`SELECT ${colunas},
			(SELECT count(*)::int FROM contatos c WHERE c.item_id = i.id AND c.status = 'pendente') AS "pedidosPendentes"
		 FROM ${tabelas} WHERE i.usuario_id = $1
		 ORDER BY i.status, i.criado_em DESC`,
		[usuarioId]
	);
	return rows;
}

export async function criarItem(usuarioId: number, item: NovoItem, foto?: FotoItem) {
	const { rows } = await db.query<{ id: number }>(
		`INSERT INTO itens (usuario_id, tipo, categoria, nome, local_id, local_detalhe, descricao,
			sensivel, pergunta, foto, foto_tipo)
		 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
		[
			usuarioId, item.tipo, item.categoria, item.nome, item.localId, item.localDetalhe,
			item.descricao, item.sensivel, item.pergunta, foto?.conteudo ?? null, foto?.tipo ?? null
		]
	);
	return rows[0].id;
}

// foto: undefined mantém a atual, null remove, FotoItem troca
export async function atualizarItem(id: number, item: NovoItem, foto?: FotoItem | null) {
	const valores: unknown[] = [
		id, item.tipo, item.categoria, item.nome, item.localId,
		item.localDetalhe, item.descricao, item.sensivel, item.pergunta
	];
	let sql = `UPDATE itens SET tipo = $2, categoria = $3, nome = $4, local_id = $5,
		local_detalhe = $6, descricao = $7, sensivel = $8, pergunta = $9, atualizado_em = now()`;

	if (foto !== undefined) {
		sql += ', foto = $10, foto_tipo = $11';
		valores.push(foto?.conteudo ?? null, foto?.tipo ?? null);
	}

	const resultado = await db.query(sql + ' WHERE id = $1', valores);
	return resultado.rowCount === 1;
}

export async function mudarStatus(id: number, status: StatusItem) {
	await db.query(
		`UPDATE itens SET status = $2,
			devolvido_em = CASE WHEN $2 = 'devolvido' THEN now() END,
			atualizado_em = now()
		 WHERE id = $1`,
		[id, status]
	);
}

export async function renovarItem(id: number) {
	await db.query(
		`UPDATE itens SET expira_em = now() + interval '${diasValidade} days' WHERE id = $1 AND status = 'aberto'`,
		[id]
	);
}

export async function excluirItem(id: number) {
	const resultado = await db.query('DELETE FROM itens WHERE id = $1', [id]);
	return resultado.rowCount === 1;
}

/**
 * Procura itens do tipo oposto (perdido x encontrado) que podem ser o mesmo objeto.
 * Pontuação = semelhança do texto (pg_trgm, de 0 a 1) + 0,2 se a categoria bate + 0,1 se o local bate.
 */
export async function itensParecidos(item: Item, limite = 3) {
	const { rows } = await db.query<Item & { pontos: number }>(
		`SELECT ${colunas}, p.pontos
		 FROM ${tabelas}
		 CROSS JOIN LATERAL (SELECT
			similarity(unaccent(i.nome || ' ' || i.descricao), unaccent($1))
			+ CASE WHEN i.categoria = $2 THEN 0.2 ELSE 0 END
			+ CASE WHEN i.local_id = $3 THEN 0.1 ELSE 0 END AS pontos) p
		 WHERE i.tipo <> $4 AND i.status = 'aberto' AND i.expira_em > now()
			AND i.usuario_id <> $5 AND ${semDenuncias} AND p.pontos >= 0.35
		 ORDER BY p.pontos DESC
		 LIMIT $6`,
		[item.nome + ' ' + item.descricao, item.categoria, item.localId, item.tipo, item.usuarioId, limite]
	);
	return rows;
}

export async function estatisticas() {
	const [totais, porLocal, porCategoria] = await Promise.all([
		db.query<{ abertos: number; devolvidos: number; diasAteDevolver: number | null }>(
			`SELECT
				count(*) FILTER (WHERE status = 'aberto' AND expira_em > now())::int AS abertos,
				count(*) FILTER (WHERE status = 'devolvido')::int AS devolvidos,
				round(avg(extract(epoch FROM devolvido_em - criado_em) / 86400)::numeric, 1)::float AS "diasAteDevolver"
			 FROM itens`
		),
		db.query<{ nome: string; total: number }>(
			`SELECT l.nome, count(*)::int AS total FROM itens i JOIN locais l ON l.id = i.local_id
			 WHERE i.tipo = 'perdido' GROUP BY l.nome ORDER BY total DESC, l.nome LIMIT 5`
		),
		db.query<{ categoria: Categoria; total: number }>(
			`SELECT categoria, count(*)::int AS total FROM itens GROUP BY categoria ORDER BY total DESC`
		)
	]);
	return { ...totais.rows[0], porLocal: porLocal.rows, porCategoria: porCategoria.rows };
}
