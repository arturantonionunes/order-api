/**
 * Utilitário de mapeamento (transformação) de dados.
 * Converte o payload recebido na API (português) para o formato
 * do banco de dados (inglês), conforme especificação do desafio.
 */

/**
 * Transforma o body da requisição no formato do banco de dados.
 *
 * Entrada (API):
 *   { numeroPedido, valorTotal, dataCriacao, items: [{ idItem, quantidadeItem, valorItem }] }
 *
 * Saída (Banco):
 *   { orderId, value, creationDate, items: [{ productId, quantity, price }] }
 *
 * @param {Object} body - Payload recebido na requisição
 * @returns {Object} Dados mapeados para o formato do banco
 */
const mapRequestToOrder = (body) => {
  const { numeroPedido, valorTotal, dataCriacao, items } = body;

  return {
    orderId: numeroPedido,
    value: valorTotal,
    creationDate: new Date(dataCriacao).toISOString(),
    items: items.map((item) => ({
      productId: parseInt(item.idItem, 10),
      quantity: item.quantidadeItem,
      price: item.valorItem,
    })),
  };
};

/**
 * Transforma os dados do banco no formato da resposta da API.
 * Mantém o formato em inglês conforme especificação.
 *
 * @param {Object} order - Registro do pedido vindo do banco
 * @param {Array} items - Lista de itens vinculados ao pedido
 * @returns {Object} Pedido formatado para resposta
 */
const mapOrderToResponse = (order, items) => {
  return {
    orderId: order.orderId,
    value: parseFloat(order.value),
    creationDate: order.creationDate,
    items: items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      price: parseFloat(item.price),
    })),
  };
};

module.exports = { mapRequestToOrder, mapOrderToResponse };