const orderService = require('../services/orderService');

/**
 * Controller responsável por receber as requisições HTTP,
 * delegar ao service e retornar as respostas adequadas.
 */

/**
 * POST /order
 * Cria um novo pedido no sistema.
 */
const create = async (req, res, next) => {
  try {
    const order = await orderService.createOrder(req.body);

    return res.status(201).json({
      message: 'Pedido criado com sucesso',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /order/:orderId
 * Retorna os dados de um pedido específico.
 */
const getById = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({ error: `Pedido "${orderId}" não encontrado` });
    }

    return res.status(200).json({ data: order });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /order/list
 * Lista todos os pedidos cadastrados.
 */
const getAll = async (req, res, next) => {
  try {
    const orders = await orderService.getAllOrders();

    return res.status(200).json({
      total: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /order/:orderId
 * Atualiza os dados de um pedido existente.
 */
const update = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await orderService.updateOrder(orderId, req.body);

    if (!order) {
      return res.status(404).json({ error: `Pedido "${orderId}" não encontrado` });
    }

    return res.status(200).json({
      message: 'Pedido atualizado com sucesso',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /order/:orderId
 * Remove um pedido do sistema.
 */
const remove = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const deleted = await orderService.deleteOrder(orderId);

    if (!deleted) {
      return res.status(404).json({ error: `Pedido "${orderId}" não encontrado` });
    }

    return res.status(200).json({ message: `Pedido "${orderId}" removido com sucesso` });
  } catch (error) {
    next(error);
  }
};

module.exports = { create, getById, getAll, update, remove };