-- Itens de exemplo. Os usuários de demonstração são criados antes pelo scripts/db-init.js.

INSERT INTO itens (usuario_id, tipo, categoria, nome, local_id, local_detalhe, descricao, criado_em, expira_em)
SELECT u.id, i.tipo, i.categoria, i.nome, l.id, i.detalhe, i.descricao,
	now() - i.idade, now() - i.idade + interval '60 days'
FROM (VALUES
	('ana@achei.local', 'encontrado', 'material', 'Caderno quadriculado', 'Cantina', 'Mesa do fundo',
		'Caderno de capa verde encontrado em cima da mesa.', interval '2 days'),
	('carlos@achei.local', 'perdido', 'chaves', 'Chave com chaveiro vermelho', 'Bloco B', 'Laboratório 2',
		'Chave pequena com um chaveiro de tecido vermelho.', interval '1 day'),
	('ana@achei.local', 'encontrado', 'garrafas', 'Garrafa azul', 'Biblioteca', '2º andar',
		'Garrafa de metal com um adesivo de montanha, deixada perto da janela.', interval '0 days'),
	('carlos@achei.local', 'perdido', 'garrafas', 'Garrafa térmica azul', 'Biblioteca', '',
		'Perdi minha garrafa de metal azul, tem um adesivo de montanha.', interval '0 days')
) AS i (email, tipo, categoria, nome, local, detalhe, descricao, idade)
JOIN usuarios u ON u.email = i.email
JOIN locais l ON l.nome = i.local;

-- um item sensível, para mostrar a pergunta de verificação
INSERT INTO itens (usuario_id, tipo, categoria, nome, local_id, descricao, sensivel, pergunta)
SELECT u.id, 'encontrado', 'documentos', 'Carteira marrom', l.id,
	'Carteira de couro com documentos. Entregue na secretaria.', true,
	'Qual o nome escrito no documento de dentro?'
FROM usuarios u, locais l
WHERE u.email = 'ana@achei.local' AND l.nome = 'Secretaria';
