/**
 * Middleware global de tratamento de erros.
 * Captura todos os erros não tratados nas rotas e retorna
 * uma resposta JSON padronizada.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);

  // Erro de pedido duplicado (regra de negócio)
  if (err.code === 'DUPLICATE_ORDER') {
    return res.status(409).json({ error: err.message });
  }

  // Erro de constraint única do PostgreSQL
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Registro duplicado no banco de dados' });
  }

  // Erro genérico do servidor
  res.status(500).json({
    error: 'Erro interno do servidor',
    ...(process.env.NODE_ENV === 'development' && { details: err.message }),
  });
};

module.exports = { errorHandler };