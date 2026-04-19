const express = require('express');
const router = express.Router();
const { createAccount, getAllAccounts, getAccountById } = require('../controllers/accountController');
const { validateCreateAccount } = require('../middleware/validation');

// Routes pour les comptes
router.post('/', validateCreateAccount, createAccount);
router.get('/', getAllAccounts);
router.get('/:id', getAccountById);

module.exports = router;