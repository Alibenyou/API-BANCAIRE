const express = require('express');
const router = express.Router();
const { 
  deposit, 
  withdraw, 
  getTransactionHistory,
  getBalance 
} = require('../controllers/transactionController');

// Routes pour les transactions
router.post('/deposit', deposit);
router.post('/withdraw', withdraw);
router.get('/history/:accountId', getTransactionHistory);
router.get('/balance/:accountId', getBalance);

module.exports = router;