const express = require('express');
const router = express.Router();
const { 
    createAccount, 
    getAllAccounts, 
    getAccountById,
    getUserAccounts,
    updateAccount
} = require('../controllers/accountController');
const { authenticate } = require('../middleware/auth');      // ← AUTH
const { validateCreateAccount } = require('../middleware/validation'); // ← VALIDATION

/**
 * @swagger
 * /api/accounts/user/{userId}:
 *   get:
 *     summary: Récupérer les comptes d'un utilisateur
 *     tags: [Comptes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des comptes de l'utilisateur
 */
router.get('/user/:userId', authenticate, getUserAccounts);

/**
 * @swagger
 * /api/accounts:
 *   post:
 *     summary: Créer un compte bancaire
 *     tags: [Comptes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - firstName
 *               - lastName
 *               - email
 *               - phone
 *             properties:
 *               userId:
 *                 type: string
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               initialDeposit:
 *                 type: number
 *               type:
 *                 type: string
 *                 enum: [courant, epargne]
 *     responses:
 *       201:
 *         description: Compte créé avec succès
 *       400:
 *         description: Données invalides
 */
router.post('/', authenticate, validateCreateAccount, createAccount);

/**
 * @swagger
 * /api/accounts:
 *   get:
 *     summary: Récupérer tous les comptes (admin)
 *     tags: [Comptes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste de tous les comptes
 */
router.get('/', authenticate, getAllAccounts);

/**
 * @swagger
 * /api/accounts/{id}:
 *   get:
 *     summary: Récupérer un compte par son ID
 *     tags: [Comptes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Détails du compte
 *       404:
 *         description: Compte non trouvé
 */
router.get('/:id', authenticate, getAccountById);

/**
 * @swagger
 * /api/accounts/{id}:
 *   patch:
 *     summary: Mettre à jour un compte (admin)
 *     tags: [Comptes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, closed]
 *               balance:
 *                 type: number
 *     responses:
 *       200:
 *         description: Compte mis à jour
 *       404:
 *         description: Compte non trouvé
 */
router.patch('/:id', authenticate, updateAccount);

module.exports = router;