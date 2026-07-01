const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

// Vérifier que le compte appartient à l'utilisateur
const checkAccountOwnership = async (accountId, userId) => {
    const account = await Account.findById(accountId);
    if (!account) throw new Error('Compte non trouvé');
    if (account.userId !== userId) {
        throw new Error('Ce compte ne vous appartient pas');
    }
    return account;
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
        
        // Vérifier que le compte appartient à l'utilisateur
        const account = await checkAccountOwnership(accountId, req.user.id);
        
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
        if (error.message === 'Compte non trouvé') {
            return res.status(404).json({ error: 'Compte non trouvé' });
        }
        if (error.message === 'Ce compte ne vous appartient pas') {
            return res.status(403).json({ error: error.message });
        }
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
        
        // Vérifier que le compte appartient à l'utilisateur
        const account = await checkAccountOwnership(accountId, req.user.id);
        
        if (account.status !== 'active') {
            return res.status(400).json({ error: 'Compte désactivé' });
        }
        
        // Vérifier le solde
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
        if (error.message === 'Compte non trouvé') {
            return res.status(404).json({ error: 'Compte non trouvé' });
        }
        if (error.message === 'Ce compte ne vous appartient pas') {
            return res.status(403).json({ error: error.message });
        }
        res.status(500).json({ error: 'Erreur lors du retrait' });
    }
};

// Obtenir le solde
const getBalance = async (req, res) => {
    try {
        const { accountId } = req.params;
        
        // Vérifier que le compte appartient à l'utilisateur
        const account = await checkAccountOwnership(accountId, req.user.id);
        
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
        if (error.message === 'Compte non trouvé') {
            return res.status(404).json({ error: 'Compte non trouvé' });
        }
        if (error.message === 'Ce compte ne vous appartient pas') {
            return res.status(403).json({ error: error.message });
        }
        res.status(500).json({ error: 'Erreur lors de la récupération du solde' });
    }
};

// Obtenir l'historique des transactions
const getTransactionHistory = async (req, res) => {
    try {
        const { accountId } = req.params;
        const { limit = 50 } = req.query;
        
        // Vérifier que le compte appartient à l'utilisateur
        const account = await checkAccountOwnership(accountId, req.user.id);
        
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
        if (error.message === 'Compte non trouvé') {
            return res.status(404).json({ error: 'Compte non trouvé' });
        }
        if (error.message === 'Ce compte ne vous appartient pas') {
            return res.status(403).json({ error: error.message });
        }
        res.status(500).json({ error: 'Erreur lors de la récupération de l\'historique' });
    }
};

module.exports = { deposit, withdraw, getBalance, getTransactionHistory };