const express = require('express');
const router = express.Router();
const { 
    deposit, 
    withdraw, 
    getTransactionHistory,
    getBalance 
} = require('../controllers/transactionController');

/**
 * @swagger
 * /api/transactions/deposit:
 *   post:
 *     summary: Effectuer un dépôt sur un compte
 *     tags: [Transactions]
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
 *                 format: uuid
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *               amount:
 *                 type: number
 *                 example: 5000
 *               description:
 *                 type: string
 *                 example: "Dépôt espèces"
 *     responses:
 *       200:
 *         description: Dépôt effectué avec succès
 *       400:
 *         description: Montant invalide
 *       404:
 *         description: Compte non trouvé
 */
router.post('/deposit', deposit);

/**
 * @swagger
 * /api/transactions/withdraw:
 *   post:
 *     summary: Effectuer un retrait sur un compte
 *     tags: [Transactions]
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
 *                 format: uuid
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *               amount:
 *                 type: number
 *                 example: 3000
 *               description:
 *                 type: string
 *                 example: "Retrait distributeur"
 *     responses:
 *       200:
 *         description: Retrait effectué avec succès
 *       400:
 *         description: Montant invalide ou solde insuffisant
 *       404:
 *         description: Compte non trouvé
 */
router.post('/withdraw', withdraw);

/**
 * @swagger
 * /api/transactions/balance/{accountId}:
 *   get:
 *     summary: Obtenir le solde d'un compte
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID du compte
 *     responses:
 *       200:
 *         description: Solde du compte
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accountId:
 *                   type: string
 *                 accountNumber:
 *                   type: string
 *                 accountHolder:
 *                   type: string
 *                 balance:
 *                   type: number
 *                 currency:
 *                   type: string
 *       404:
 *         description: Compte non trouvé
 */
router.get('/balance/:accountId', getBalance);

/**
 * @swagger
 * /api/transactions/history/{accountId}:
 *   get:
 *     summary: Obtenir l'historique des transactions d'un compte
 *     tags: [Transactions]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID du compte
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Nombre maximum de transactions à retourner
 *     responses:
 *       200:
 *         description: Historique des transactions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accountId:
 *                   type: string
 *                 accountNumber:
 *                   type: string
 *                 currentBalance:
 *                   type: number
 *                 totalTransactions:
 *                   type: integer
 *                 transactions:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Transaction'
 *       404:
 *         description: Compte non trouvé
 */
router.get('/history/:accountId', getTransactionHistory);

module.exports = router;