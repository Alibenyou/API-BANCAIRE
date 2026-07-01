const express = require('express');
const router = express.Router();
const { 
    deposit, 
    withdraw, 
    getTransactionHistory,
    getBalance 
} = require('../controllers/transactionController');
const { authenticate } = require('../middleware/auth');

/**
 * @swagger
 * /api/transactions/deposit:
 *   post:
 *     summary: Effectuer un dépôt
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - accountId
 *               - amount
 *             properties:
 *               accountId:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Dépôt effectué
 *       400:
 *         description: Erreur de validation
 */
router.post('/deposit', authenticate, deposit);

/**
 * @swagger
 * /api/transactions/withdraw:
 *   post:
 *     summary: Effectuer un retrait
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - accountId
 *               - amount
 *             properties:
 *               accountId:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Retrait effectué
 *       400:
 *         description: Erreur de validation ou solde insuffisant
 */
router.post('/withdraw', authenticate, withdraw);

/**
 * @swagger
 * /api/transactions/balance/{accountId}:
 *   get:
 *     summary: Obtenir le solde d'un compte
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Solde du compte
 *       404:
 *         description: Compte non trouvé
 */
router.get('/balance/:accountId', authenticate, getBalance);

/**
 * @swagger
 * /api/transactions/history/{accountId}:
 *   get:
 *     summary: Obtenir l'historique des transactions
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: Historique des transactions
 *       404:
 *         description: Compte non trouvé
 */
router.get('/history/:accountId', authenticate, getTransactionHistory);

module.exports = router;