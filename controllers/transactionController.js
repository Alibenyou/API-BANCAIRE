const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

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
        const account = await Account.findById(accountId);
        if (!account) {
            return res.status(404).json({ error: 'Compte non trouvé' });
        }
        
        if (account.status !== 'active') {
            return res.status(400).json({ error: 'Compte désactivé' });
        }
        
        const oldBalance = account.balance;
        const newBalance = oldBalance + amount;
        
        // Mettre à jour le compte
        await Account.update(accountId, { balance: newBalance });
        
        // Enregistrer la transaction
        const transaction = await Transaction.save({
            accountId,
            accountNumber: account.accountNumber,
            type: 'DEPOSIT',
            amount: amount,
            oldBalance: oldBalance,
            newBalance: newBalance,
            description: description || 'Dépôt d\'argent'
        });
        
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
        const account = await Account.findById(accountId);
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
        
        const oldBalance = account.balance;
        const newBalance = oldBalance - amount;
        
        // Mettre à jour le compte
        await Account.update(accountId, { balance: newBalance });
        
        // Enregistrer la transaction
        const transaction = await Transaction.save({
            accountId,
            accountNumber: account.accountNumber,
            type: 'WITHDRAWAL',
            amount: amount,
            oldBalance: oldBalance,
            newBalance: newBalance,
            description: description || 'Retrait d\'argent'
        });
        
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

// Obtenir l'historique des transactions
const getTransactionHistory = async (req, res) => {
    try {
        const { accountId } = req.params;
        const { limit = 50 } = req.query;
        
        const account = await Account.findById(accountId);
        if (!account) {
            return res.status(404).json({ error: 'Compte non trouvé' });
        }
        
        const transactions = await Transaction.getHistory(accountId, parseInt(limit));
        
        res.json({
            accountId,
            accountNumber: account.accountNumber,
            currentBalance: account.balance,
            totalTransactions: transactions.length,
            transactions: transactions
        });
        
    } catch (error) {
        console.error('❌ Erreur historique:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération de l\'historique' });
    }
};

// Obtenir le solde
const getBalance = async (req, res) => {
    try {
        const { accountId } = req.params;
        
        const account = await Account.findById(accountId);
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