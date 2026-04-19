const Account = require('../models/Account');

// Créer un compte
const createAccount = async (req, res) => {
    console.log('📥 Requête reçue pour création de compte');
    console.log('Body:', req.body);
    
    try {
        const { firstName, lastName, email, phone, initialDeposit, type } = req.body;
        
        // Validation
        if (!firstName || !lastName || !email || !phone) {
            return res.status(400).json({ 
                error: 'Champs manquants',
                required: ['firstName', 'lastName', 'email', 'phone']
            });
        }
        
        // Vérifier si l'email existe déjà
        const existingAccount = await Account.findByEmail(email);
        if (existingAccount) {
            return res.status(409).json({ error: 'Un compte existe déjà avec cet email' });
        }
        
        const newAccount = await Account.create({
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
            account: newAccount
        });
        
    } catch (error) {
        console.error('❌ Erreur détaillée:', error);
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
        
        const accounts = await Account.findAll(filters);
        
        res.json({
            total: accounts.length,
            accounts: accounts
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
        const account = await Account.findById(id);
        
        if (!account) {
            return res.status(404).json({ error: 'Compte non trouvé' });
        }
        
        res.json(account);
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération du compte' });
    }
};

module.exports = { createAccount, getAllAccounts, getAccountById };