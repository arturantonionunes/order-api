require('dotenv').config();
const pool = require('../config/database');

/**
 * Script de migração do banco de dados.
 * Cria as tabelas 'orders' e 'items' conforme especificação do desafio.
 *
 * Executar com: npm run db:migrate
 */
const migrate = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Tabela de pedidos (Order)
    await client.query(`
      CREATE TABLE IF NOT EXISTS orders (
        "orderId"       VARCHAR(100) PRIMARY KEY,
        "value"         NUMERIC(12,2)  NOT NULL,
        "creationDate"  TIMESTAMPTZ    NOT NULL
      );
    `);
    console.log('Tabela "orders" criada com sucesso');

    // Tabela de itens do pedido (Items)
    await client.query(`
      CREATE TABLE IF NOT EXISTS items (
        id              SERIAL PRIMARY KEY,
        "orderId"       VARCHAR(100)   NOT NULL REFERENCES orders("orderId") ON DELETE CASCADE,
        "productId"     INTEGER        NOT NULL,
        quantity        INTEGER        NOT NULL,
        price           NUMERIC(12,2)  NOT NULL
      );
    `);
    console.log('Tabela "items" criada com sucesso');

    // Índice para buscas por orderId na tabela items
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_items_order_id ON items("orderId");
    `);
    console.log('Índice criado na tabela "items"');

    await client.query('COMMIT');
    console.log('\nMigração concluída com sucesso!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Erro na migração:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
};

migrate();