const { Pool } = require('pg');

/**
 * Configuração do pool de conexões com PostgreSQL.
 * Utiliza variáveis de ambiente para manter credenciais seguras.
 */
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Loga evento de conexão para debug
pool.on('connect', () => {
  console.log('📦 Conectado ao banco de dados PostgreSQL');
});

// Loga erros inesperados no pool
pool.on('error', (err) => {
  console.error('❌ Erro inesperado no pool do banco de dados:', err.message);
  process.exit(1);
});

module.exports = pool;