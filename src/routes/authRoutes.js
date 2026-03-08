const { Router } = require('express');
const jwt = require('jsonwebtoken');

const router = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Autenticação - Obter token JWT
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: admin
 *               password:
 *                 type: string
 *                 example: admin
 *     responses:
 *       200:
 *         description: Token gerado com sucesso
 *       400:
 *         description: Campos obrigatórios ausentes
 *       401:
 *         description: Credenciais inválidas
 */

/**
 * POST /auth/login
 * Endpoint de autenticação simplificada.
 * Gera um token JWT para acesso às rotas protegidas.
 *
 * Body: { "username": "admin", "password": "admin" }
 *
 * Nota: Em produção, as credenciais seriam validadas contra
 * um banco de dados com senhas criptografadas (bcrypt).
 */
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Validação dos campos obrigatórios
  if (!username || !password) {
    return res.status(400).json({ error: 'Campos "username" e "password" são obrigatórios' });
  }

  // Credenciais de demonstração
  if (username !== 'admin' || password !== 'admin') {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }

  const token = jwt.sign(
    { username, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return res.status(200).json({
    message: 'Login realizado com sucesso',
    token,
  });
});

module.exports = router;