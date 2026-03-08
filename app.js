const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

// --- Middlewares globais ---

// Helmet: adiciona headers de segurança HTTP
app.use(helmet());

// CORS: permite requisições de diferentes origens
app.use(cors());

// Parser: converte o body das requisições para JSON
app.use(express.json());

// --- Documentação da API (Swagger UI) ---
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// --- Rotas ---
app.use('/auth', authRoutes);
app.use('/order', orderRoutes);

// Rota raiz - health check
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Order API - Desafio Jitterbit',
    version: '1.0.0',
    docs: '/api-docs',
  });
});

// Tratamento de rotas inexistentes
app.use((req, res) => {
  res.status(404).json({ error: `Rota "${req.method} ${req.originalUrl}" não encontrada` });
});

// Middleware global de erros (deve ser o último)
app.use(errorHandler);

module.exports = app;