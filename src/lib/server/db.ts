import pg from 'pg';
import { DATABASE_URL } from '$app/env/private';

export const db = new pg.Pool({ connectionString: DATABASE_URL });

// sem isso o servidor inteiro cai se o postgres reiniciar
db.on('error', (erro) => {
	console.error('Erro na conexão com o banco:', erro.message);
});
