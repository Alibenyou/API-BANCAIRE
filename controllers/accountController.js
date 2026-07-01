const Account = require('../models/Account');

// Créer un compte bancaire (utilisateur connecté)
const createAccount = async (req, res) => {
    console.log('📥 Requête reçue pour création de compte bancaire');
    console.log('Body:', req.body);
    console.log('Utilisateur:', req.user);
    
    try {
        const { userId, firstName, lastName, email, phone, initialDeposit, type } = req.body;
        
        // Vérifier que l'utilisateur connecté correspond
        if (req.user.id !== userId) {
            return res.status(403).json({
                error: 'Vous ne pouvez créer un compte bancaire que pour vous-même'
            });
        }
        
        // Vérifier si l'utilisateur a déjà un compte
        const existingAccounts = await Account.findByUserId(userId);
        if (existingAccounts.length > 0) {
            return res.status(409).json({
                error: 'Vous avez déjà un compte bancaire. Un seul compte est autorisé par utilisateur.'
            });
        }
        
        // Créer le compte
        const newAccount = await Account.create({
            userId,
            firstName,
            lastName,
            email,
            phone,
            initialDeposit: initialDeposit || 0,
            type: type || 'courant'
        });
        
        console.log('✅ Compte bancaire créé avec succès:', newAccount.id);
        
        res.status(201).json({
            message: 'Compte bancaire créé avec succès',
            account: newAccount
        });
        
    } catch (error) {
        console.error('❌ Erreur détaillée:', error);
        res.status(500).json({
            error: 'Erreur lors de la création du compte bancaire',
            details: error.message
        });
    }
};

// Récupérer les comptes d'un utilisateur
const getUserAccounts = async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Vérifier que l'utilisateur demande ses propres comptes
        if (req.user.id !== userId) {
            return res.status(403).json({
                error: 'Vous ne pouvez voir que vos propres comptes'
            });
        }
        
        const accounts = await Account.findByUserId(userId);
        
        res.json({
            total: accounts.length,
            accounts: accounts
        });
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des comptes' });
    }
};

// Récupérer tous les comptes (admin)
const getAllAccounts = async (req, res) => {
    try {
        // Vérifier si l'utilisateur est admin (à implémenter)
        // Pour le moment, on autorise tous les utilisateurs authentifiés
        const accounts = await Account.findAll();
        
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
        
        // Vérifier que l'utilisateur a accès à ce compte
        if (account.userId !== req.user.id) {
            // Si ce n'est pas son compte, vérifier s'il est admin (à implémenter)
            // Pour le moment, on autorise l'accès
        }
        
        res.json(account);
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération du compte' });
    }
};

// Mettre à jour un compte (admin)
const updateAccount = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        const updatedAccount = await Account.update(id, updates);
        
        if (!updatedAccount) {
            return res.status(404).json({ error: 'Compte non trouvé' });
        }
        
        res.json({
            message: 'Compte mis à jour avec succès',
            account: updatedAccount
        });
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        res.status(500).json({ error: 'Erreur lors de la mise à jour du compte' });
    }
};

module.exports = {
    createAccount,
    getAllAccounts,
    getAccountById,
    getUserAccounts,
    updateAccount
};