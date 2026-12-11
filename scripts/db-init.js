// Cria as tabelas e, se o banco estiver vazio, os usuários e itens de exemplo.
// npm run db:init  -> mantém o que já existe
// npm run db:reset -> apaga tudo e cria de novo
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { gerarHash } from '../src/lib/server/senha.ts';

if (!process.env.DATABASE_URL) {
	console.error('Faltou o DATABASE_URL no .env (copie o .env.example)');
	process.exit(1);
}

const tabelas = [
	'auditoria', 'denuncias', 'notificacoes', 'alertas', 'contatos',
	'itens', 'locais', 'sessoes', 'usuarios'
];

// só para desenvolvimento, não use essas contas em produção
const usuariosDemo = [
	{ nome: 'Ana Souza', email: 'ana@achei.local', papel: 'usuario' },
	{ nome: 'Carlos Lima', email: 'carlos@achei.local', papel: 'usuario' },
	{ nome: 'Administração', email: 'admin@achei.local', papel: 'admin' }
];
const senhaDemo = 'achei123';

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });

try {
	await cliente.connect();

	if (process.argv.includes('--reset')) {
		await cliente.query(`DROP TABLE IF EXISTS ${tabelas.join(', ')} CASCADE`);
	}

	// banco da Sprint 2 ainda sem a coluna nova: o CREATE IF NOT EXISTS não resolve isso
	const antigo = await cliente.query(
		`SELECT 1 FROM information_schema.tables t
		 WHERE t.table_name = 'itens' AND NOT EXISTS (
			SELECT 1 FROM information_schema.columns c
			WHERE c.table_name = 'itens' AND c.column_name = 'usuario_id')`
	);
	if (antigo.rowCount) {
		throw new Error('o banco ainda está no formato da Sprint 2. Rode npm run db:reset');
	}

	await cliente.query(await readFile('db/schema.sql', 'utf8'));

	const { rows } = await cliente.query('SELECT count(*)::int AS total FROM usuarios');
	if (rows[0].total === 0) {
		for (const usuario of usuariosDemo) {
			await cliente.query(
				'INSERT INTO usuarios (nome, email, senha_hash, papel) VALUES ($1, $2, $3, $4)',
				[usuario.nome, usuario.email, await gerarHash(senhaDemo), usuario.papel]
			);
		}
		await cliente.query(await readFile('db/seed.sql', 'utf8'));
		console.log(`Banco criado com dados de exemplo. Contas: ${usuariosDemo.map((u) => u.email).join(', ')} (senha ${senhaDemo})`);
	} else {
		console.log('Tabelas conferidas, nenhum dado foi apagado');
	}
} catch (erro) {
	// ECONNREFUSED quase sempre é o postgres desligado
	console.error('Erro ao preparar o banco:', erro.message || erro.code);
	process.exitCode = 1;
} finally {
	await cliente.end();
}
