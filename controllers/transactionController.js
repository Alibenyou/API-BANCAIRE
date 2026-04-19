const Account = require('../models/Account');
const fs = require('fs');
const path = require('path');

const TRANSACTIONS_PATH = path.join(process.cwd(), 'data', 'transactions.json');

// Initialiser le fichier des transactions
const initTransactionsFile = () => {
  if (!fs.existsSync(TRANSACTIONS_PATH)) {
    fs.writeFileSync(TRANSACTIONS_PATH, JSON.stringify({ transactions: [] }, null, 2));
  }
};

// Lire les transactions
const readTransactions = () => {
  initTransactionsFile();
  const data = fs.readFileSync(TRANSACTIONS_PATH, 'utf8');
  return JSON.parse(data);
};

// Sauvegarder une transaction
const saveTransaction = (transaction) => {
  const db = readTransactions();
  db.transactions.push(transaction);
  fs.writeFileSync(TRANSACTIONS_PATH, JSON.stringify(db, null, 2));
};

// Effectuer un dépôt
const deposit = async (req, res) => {
  try {
    const { accountId, amount, description } = req.body;
    
    // Validation
    if (!accountId) {
      return res.status(400).json({ error: 'ID du compte requis' });
    }
    
    if (!amount || amount <= 0 || isNaN(amount)) {
      return res.status(400).json({ error: 'Le montant doit être un nombre positif' });
    }
    
    // Vérifier si le compte existe
    const account = Account.findById(accountId);
    if (!account) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }
    
    if (account.status !== 'active') {
      return res.status(400).json({ error: 'Compte désactivé' });
    }
    
    // Calculer le nouveau solde
    const newBalance = account.balance + amount;
    
    // Mettre à jour le compte
    Account.update(accountId, { balance: newBalance });
    
    // Enregistrer la transaction
    const transaction = {
      id: require('uuid').v4(),
      accountId,
      accountNumber: account.accountNumber,
      type: 'DEPOSIT',
      amount: amount,
      oldBalance: account.balance,
      newBalance: newBalance,
      description: description || 'Dépôt d\'argent',
      date: new Date().toISOString()
    };
    saveTransaction(transaction);
    
    res.json({
      success: true,
      message: `Dépôt de ${amount} FCFA effectué avec succès`,
      transaction: {
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        newBalance: transaction.newBalance,
        date: transaction.date
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur dépôt:', error);
    res.status(500).json({ error: 'Erreur lors du dépôt' });
  }
};

// Effectuer un retrait
const withdraw = async (req, res) => {
  try {
    const { accountId, amount, description } = req.body;
    
    // Validation
    if (!accountId) {
      return res.status(400).json({ error: 'ID du compte requis' });
    }
    
    if (!amount || amount <= 0 || isNaN(amount)) {
      return res.status(400).json({ error: 'Le montant doit être un nombre positif' });
    }
    
    // Vérifier si le compte existe
    const account = Account.findById(accountId);
    if (!account) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }
    
    if (account.status !== 'active') {
      return res.status(400).json({ error: 'Compte désactivé' });
    }
    
    // Vérifier le solde suffisant
    if (account.balance < amount) {
      return res.status(400).json({ 
        error: 'Solde insuffisant',
        currentBalance: account.balance,
        requestedAmount: amount,
        deficit: amount - account.balance
      });
    }
    
    // Calculer le nouveau solde
    const newBalance = account.balance - amount;
    
    // Mettre à jour le compte
    Account.update(accountId, { balance: newBalance });
    
    // Enregistrer la transaction
    const transaction = {
      id: require('uuid').v4(),
      accountId,
      accountNumber: account.accountNumber,
      type: 'WITHDRAWAL',
      amount: amount,
      oldBalance: account.balance,
      newBalance: newBalance,
      description: description || 'Retrait d\'argent',
      date: new Date().toISOString()
    };
    saveTransaction(transaction);
    
    res.json({
      success: true,
      message: `Retrait de ${amount} FCFA effectué avec succès`,
      transaction: {
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount,
        newBalance: transaction.newBalance,
        date: transaction.date
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur retrait:', error);
    res.status(500).json({ error: 'Erreur lors du retrait' });
  }
};

// Obtenir l'historique des transactions d'un compte
const getTransactionHistory = async (req, res) => {
  try {
    const { accountId } = req.params;
    const { limit = 50 } = req.query;
    
    const transactions = readTransactions();
    const accountTransactions = transactions.transactions
      .filter(t => t.accountId === accountId)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, parseInt(limit));
    
    const account = Account.findById(accountId);
    
    res.json({
      accountId,
      accountNumber: account?.accountNumber,
      currentBalance: account?.balance || 0,
      totalTransactions: accountTransactions.length,
      transactions: accountTransactions
    });
    
  } catch (error) {
    console.error('❌ Erreur historique:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'historique' });
  }
};

// Obtenir le solde d'un compte
const getBalance = async (req, res) => {
  try {
    const { accountId } = req.params;
    
    const account = Account.findById(accountId);
    if (!account) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }
    
    res.json({
      accountId: account.id,
      accountNumber: account.accountNumber,
      accountHolder: `${account.firstName} ${account.lastName}`,
      balance: account.balance,
      currency: 'FCFA',
      lastUpdated: account.updatedAt
    });
    
  } catch (error) {
    console.error('❌ Erreur solde:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du solde' });
  }
};

module.exports = { deposit, withdraw, getTransactionHistory, getBalance };