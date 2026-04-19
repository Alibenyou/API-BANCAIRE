const express = require('express');
const router = express.Router();
const { createAccount, getAllAccounts, getAccountById } = require('../controllers/accountController');
const { validateCreateAccount } = require('../middleware/validation');

/**
 * @swagger
 * /api/accounts:
 *   post:
 *     summary: Créer un nouveau compte bancaire
 *     tags: [Comptes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - phone
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: "Jean"
 *               lastName:
 *                 type: string
 *                 example: "Dupont"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "jean.dupont@email.com"
 *               phone:
 *                 type: string
 *                 example: "0612345678"
 *               initialDeposit:
 *                 type: number
 *                 example: 10000
 *               type:
 *                 type: string
 *                 enum: [courant, epargne]
 *                 example: "courant"
 *     responses:
 *       201:
 *         description: Compte créé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 account:
 *                   $ref: '#/components/schemas/Account'
 *       400:
 *         description: Données invalides
 *       409:
 *         description: Email déjà utilisé
 */
router.post('/', validateCreateAccount, createAccount);

/**
 * @swagger
 * /api/accounts:
 *   get:
 *     summary: Récupérer la liste de tous les comptes
 *     tags: [Comptes]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, closed]
 *         description: Filtrer par statut
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [courant, epargne]
 *         description: Filtrer par type de compte
 *     responses:
 *       200:
 *         description: Liste des comptes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 accounts:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Account'
 */
router.get('/', getAllAccounts);

/**
 * @swagger
 * /api/accounts/{id}:
 *   get:
 *     summary: Obtenir les détails d'un compte spécifique
 *     tags: [Comptes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID du compte
 *     responses:
 *       200:
 *         description: Détails du compte
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Account'
 *       404:
 *         description: Compte non trouvé
 */
router.get('/:id', getAccountById);

module.exports = router;