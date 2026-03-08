const orderModel = require('../models/orderModel');
const { mapRequestToOrder, mapOrderToResponse } = require('../utils/mapper');

/**
 * Service responsável pela lógica de negócio dos pedidos.
 * Faz a ponte entre o controller e o model, aplicando
 * transformações e validações necessárias.
 */

/**
 * Cria um novo pedido.
 * Aplica o mapeamento dos campos (PT -> EN) antes de salvar.
 *
 * @param {Object} body - Payload da requisição (formato português)
 * @returns {Object} Pedido criado (formato inglês)
 * @throws {Error} Se o pedido já existir (código DUPLICATE_ORDER)
 */
const createOrder = async (body) => {
  const mappedData = mapRequestToOrder(body);

  // Verifica se o pedido já existe
  const existing = await orderModel.findByOrderId(mappedData.orderId);
  if (existing) {
    const error = new Error(`Pedido "${mappedData.orderId}" já existe`);
    error.code = 'DUPLICATE_ORDER';
    throw error;
  }

  const { order, items } = await orderModel.createOrder(mappedData);
  return mapOrderToResponse(order, items);
};

/**
 * Busca um pedido pelo seu identificador.
 *
 * @param {string} orderId - Identificador do pedido
 * @returns {Object|null} Pedido formatado ou null
 */
const getOrderById = async (orderId) => {
  const result = await orderModel.findByOrderId(orderId);
  if (!result) return null;

  return mapOrderToResponse(result.order, result.items);
};

/**
 * Lista todos os pedidos cadastrados.
 *
 * @returns {Array} Lista de pedidos formatados
 */
const getAllOrders = async () => {
  const results = await orderModel.findAll();
  return results.map(({ order, items }) => mapOrderToResponse(order, items));
};

/**
 * Atualiza um pedido existente.
 * Aplica o mapeamento dos campos antes de atualizar.
 *
 * @param {string} orderId - Identificador do pedido a atualizar
 * @param {Object} body - Payload da requisição (formato português)
 * @returns {Object|null} Pedido atualizado ou null se não encontrado
 */
const updateOrder = async (orderId, body) => {
  const mappedData = mapRequestToOrder(body);
  const result = await orderModel.updateOrder(orderId, mappedData);

  if (!result) return null;

  return mapOrderToResponse(result.order, result.items);
};

/**
 * Remove um pedido do sistema.
 *
 * @param {string} orderId - Identificador do pedido a remover
 * @returns {boolean} true se removido, false se não encontrado
 */
const deleteOrder = async (orderId) => {
  return orderModel.deleteOrder(orderId);
};

module.exports = { createOrder, getOrderById, getAllOrders, updateOrder, deleteOrder };