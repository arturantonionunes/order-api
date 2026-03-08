const pool = require('../config/database');

/**
 * Model responsável por todas as operações de banco de dados
 * relacionadas a pedidos (orders) e seus itens.
 */

/**
 * Insere um novo pedido e seus itens no banco de dados.
 * Utiliza transação para garantir consistência dos dados.
 *
 * @param {Object} orderData - Dados do pedido já mapeados
 * @returns {Object} Pedido criado com seus itens
 */
const createOrder = async (orderData) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Insere o pedido na tabela orders
    const orderResult = await client.query(
      `INSERT INTO orders ("orderId", "value", "creationDate")
       VALUES ($1, $2, $3)
       RETURNING *`,
      [orderData.orderId, orderData.value, orderData.creationDate]
    );

    // Insere cada item na tabela items
    const insertedItems = [];
    for (const item of orderData.items) {
      const itemResult = await client.query(
        `INSERT INTO items ("orderId", "productId", quantity, price)
         VALUES ($1, $2, $3, $4)
         RETURNING "productId", quantity, price`,
        [orderData.orderId, item.productId, item.quantity, item.price]
      );
      insertedItems.push(itemResult.rows[0]);
    }

    await client.query('COMMIT');

    return { order: orderResult.rows[0], items: insertedItems };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Busca um pedido pelo orderId, incluindo seus itens.
 *
 * @param {string} orderId - Identificador do pedido
 * @returns {Object|null} Pedido com itens ou null se não encontrado
 */
const findByOrderId = async (orderId) => {
  const orderResult = await pool.query(
    'SELECT "orderId", "value", "creationDate" FROM orders WHERE "orderId" = $1',
    [orderId]
  );

  if (orderResult.rows.length === 0) return null;

  const itemsResult = await pool.query(
    'SELECT "productId", quantity, price FROM items WHERE "orderId" = $1',
    [orderId]
  );

  return { order: orderResult.rows[0], items: itemsResult.rows };
};

/**
 * Lista todos os pedidos com seus respectivos itens.
 *
 * @returns {Array} Lista de pedidos
 */
const findAll = async () => {
  const ordersResult = await pool.query(
    'SELECT "orderId", "value", "creationDate" FROM orders ORDER BY "creationDate" DESC'
  );

  const orders = [];
  for (const order of ordersResult.rows) {
    const itemsResult = await pool.query(
      'SELECT "productId", quantity, price FROM items WHERE "orderId" = $1',
      [order.orderId]
    );
    orders.push({ order, items: itemsResult.rows });
  }

  return orders;
};

/**
 * Atualiza um pedido existente e seus itens.
 * Remove os itens antigos e insere os novos (estratégia replace).
 *
 * @param {string} orderId - Identificador do pedido a atualizar
 * @param {Object} orderData - Novos dados do pedido
 * @returns {Object|null} Pedido atualizado ou null se não encontrado
 */
const updateOrder = async (orderId, orderData) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Verifica se o pedido existe
    const existing = await client.query(
      'SELECT "orderId" FROM orders WHERE "orderId" = $1',
      [orderId]
    );

    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return null;
    }

    // Atualiza o pedido
    const orderResult = await client.query(
      `UPDATE orders
       SET "value" = $1, "creationDate" = $2
       WHERE "orderId" = $3
       RETURNING *`,
      [orderData.value, orderData.creationDate, orderId]
    );

    // Remove itens antigos e insere os novos
    await client.query('DELETE FROM items WHERE "orderId" = $1', [orderId]);

    const insertedItems = [];
    for (const item of orderData.items) {
      const itemResult = await client.query(
        `INSERT INTO items ("orderId", "productId", quantity, price)
         VALUES ($1, $2, $3, $4)
         RETURNING "productId", quantity, price`,
        [orderId, item.productId, item.quantity, item.price]
      );
      insertedItems.push(itemResult.rows[0]);
    }

    await client.query('COMMIT');

    return { order: orderResult.rows[0], items: insertedItems };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Remove um pedido e seus itens (cascade) do banco de dados.
 *
 * @param {string} orderId - Identificador do pedido a remover
 * @returns {boolean} true se removido, false se não encontrado
 */
const deleteOrder = async (orderId) => {
  const result = await pool.query(
    'DELETE FROM orders WHERE "orderId" = $1 RETURNING "orderId"',
    [orderId]
  );

  return result.rows.length > 0;
};

module.exports = { createOrder, findByOrderId, findAll, updateOrder, deleteOrder };