// Transforma um usuário em administrador.
// Uso: npm run db:admin -- email@exemplo.com
import pg from 'pg';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
	console.error('Informe o e-mail: npm run db:admin -- email@exemplo.com');
	process.exit(1);
}

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
	await cliente.connect();
	const resultado = await cliente.query("UPDATE usuarios SET papel = 'admin' WHERE email = $1", [email]);
	console.log(resultado.rowCount ? `${email} agora é administrador` : `Nenhum usuário com o e-mail ${email}`);
} catch (erro) {
	console.error('Erro:', erro.message || erro.code);
	process.exitCode = 1;
} finally {
	await cliente.end();
}
