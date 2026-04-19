const Account = require('../models/Account');

// Créer un compte
const createAccount = async (req, res) => {
  console.log('📥 Requête reçue pour création de compte');
  console.log('Body:', req.body);
  
  try {
    const { firstName, lastName, email, phone, initialDeposit, type } = req.body;
    
    // Validation supplémentaire
    if (!firstName || !lastName || !email || !phone) {
      return res.status(400).json({ 
        error: 'Champs manquants',
        required: ['firstName', 'lastName', 'email', 'phone']
      });
    }
    
    // Vérifier si l'email existe déjà
    const existingAccounts = Account.findAll();
    const emailExists = existingAccounts.some(acc => acc.email === email);
    
    if (emailExists) {
      return res.status(409).json({ error: 'Un compte existe déjà avec cet email' });
    }
    
    const newAccount = Account.create({
      firstName,
      lastName,
      email,
      phone,
      initialDeposit: initialDeposit || 0,
      type: type || 'courant'
    });
    
    console.log('✅ Compte créé avec succès:', newAccount.id);
    
    res.status(201).json({
      message: 'Compte créé avec succès',
      account: {
        id: newAccount.id,
        accountNumber: newAccount.accountNumber,
        firstName: newAccount.firstName,
        lastName: newAccount.lastName,
        email: newAccount.email,
        balance: newAccount.balance,
        type: newAccount.type,
        createdAt: newAccount.createdAt
      }
    });
    
  } catch (error) {
    console.error('❌ Erreur détaillée:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ 
      error: 'Erreur lors de la création du compte',
      details: error.message 
    });
  }
};

// Lister tous les comptes
const getAllAccounts = async (req, res) => {
  try {
    const { status, type } = req.query;
    const filters = {};
    
    if (status) filters.status = status;
    if (type) filters.type = type;
    
    const accounts = Account.findAll(filters);
    
    const sanitizedAccounts = accounts.map(acc => ({
      id: acc.id,
      accountNumber: acc.accountNumber,
      firstName: acc.firstName,
      lastName: acc.lastName,
      email: acc.email,
      balance: acc.balance,
      type: acc.type,
      status: acc.status,
      createdAt: acc.createdAt
    }));
    
    res.json({
      total: sanitizedAccounts.length,
      accounts: sanitizedAccounts
    });
    
  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des comptes' });
  }
};

// Obtenir un compte spécifique
const getAccountById = async (req, res) => {
  try {
    const { id } = req.params;
    const account = Account.findById(id);
    
    if (!account) {
      return res.status(404).json({ error: 'Compte non trouvé' });
    }
    
    res.json({
      id: account.id,
      accountNumber: account.accountNumber,
      firstName: account.firstName,
      lastName: account.lastName,
      email: account.email,
      phone: account.phone,
      balance: account.balance,
      type: account.type,
      status: account.status,
      createdAt: account.createdAt
    });
    
  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du compte' });
  }
};

module.exports = { createAccount, getAllAccounts, getAccountById };