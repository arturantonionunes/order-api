/**
 * Middleware de validação do payload de pedidos.
 * Garante que todos os campos obrigatórios estejam presentes
 * e no formato correto antes de chegar ao controller.
 */
const validateOrderBody = (req, res, next) => {
  const { numeroPedido, valorTotal, dataCriacao, items } = req.body;
  const errors = [];

  // Validação dos campos obrigatórios do pedido
  if (!numeroPedido || typeof numeroPedido !== 'string') {
    errors.push('Campo "numeroPedido" é obrigatório e deve ser uma string');
  }

  if (valorTotal === undefined || typeof valorTotal !== 'number' || valorTotal < 0) {
    errors.push('Campo "valorTotal" é obrigatório e deve ser um número positivo');
  }

  if (!dataCriacao || isNaN(new Date(dataCriacao).getTime())) {
    errors.push('Campo "dataCriacao" é obrigatório e deve ser uma data válida');
  }

  if (!Array.isArray(items) || items.length === 0) {
    errors.push('Campo "items" é obrigatório e deve conter ao menos um item');
  }

  // Validação dos itens do pedido
  if (Array.isArray(items)) {
    items.forEach((item, index) => {
      if (!item.idItem) {
        errors.push(`Item [${index}]: campo "idItem" é obrigatório`);
      }
      if (item.quantidadeItem === undefined || typeof item.quantidadeItem !== 'number' || item.quantidadeItem < 1) {
        errors.push(`Item [${index}]: campo "quantidadeItem" é obrigatório e deve ser >= 1`);
      }
      if (item.valorItem === undefined || typeof item.valorItem !== 'number' || item.valorItem < 0) {
        errors.push(`Item [${index}]: campo "valorItem" é obrigatório e deve ser >= 0`);
      }
    });
  }

  // Se houver erros, retorna 400 com a lista de problemas
  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Dados inválidos',
      details: errors,
    });
  }

  next();
};

module.exports = { validateOrderBody };