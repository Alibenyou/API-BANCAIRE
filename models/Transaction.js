const supabase = require('../config/supabase');
const { v4: uuidv4 } = require('uuid');

class Transaction {
    // Sauvegarder une transaction
    static async save(transactionData) {
        try {
            const { data, error } = await supabase
                .from('transactions')
                .insert([{
                    account_id: transactionData.accountId,
                    account_number: transactionData.accountNumber,
                    type: transactionData.type,
                    amount: transactionData.amount,
                    old_balance: transactionData.oldBalance,
                    new_balance: transactionData.newBalance,
                    description: transactionData.description || ''
                }])
                .select()
                .single();
            
            if (error) throw error;
            
            return {
                id: data.id,
                accountId: data.account_id,
                accountNumber: data.account_number,
                type: data.type,
                amount: parseFloat(data.amount),
                oldBalance: parseFloat(data.old_balance),
                newBalance: parseFloat(data.new_balance),
                description: data.description,
                date: data.created_at
            };
        } catch (error) {
            console.error('❌ Erreur sauvegarde transaction:', error);
            throw error;
        }
    }
    
    // Récupérer l'historique d'un compte
    static async getHistory(accountId, limit = 50) {
        try {
            const { data, error } = await supabase
                .from('transactions')
                .select('*')
                .eq('account_id', accountId)
                .order('created_at', { ascending: false })
                .limit(limit);
            
            if (error) throw error;
            
            return data.map(transaction => ({
                id: transaction.id,
                accountId: transaction.account_id,
                accountNumber: transaction.account_number,
                type: transaction.type,
                amount: parseFloat(transaction.amount),
                oldBalance: parseFloat(transaction.old_balance),
                newBalance: parseFloat(transaction.new_balance),
                description: transaction.description,
                date: transaction.created_at
            }));
        } catch (error) {
            console.error('❌ Erreur lecture historique:', error);
            return [];
        }
    }
}

module.exports = Transaction;