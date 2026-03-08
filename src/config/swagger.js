const swaggerJsdoc = require('swagger-jsdoc');

/**
 * Configuração do Swagger para documentação automática da API.
 * As definições são extraídas dos comentários JSDoc nas rotas.
 */
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Order API - Desafio Jitterbit',
      version: '1.0.0',
      description: 'API REST para gerenciamento de pedidos',
      contact: {
        name: 'Artur Antonio Nunes',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desenvolvimento',
      },
    ],
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;