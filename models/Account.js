const supabase = require('../config/supabase');

class Account {
    // Créer un compte avec userId
    static async create(accountData) {
        try {
            const accountNumber = accountData.accountNumber || 
                `ACC${Date.now()}${Math.floor(Math.random() * 1000)}`;
            
            const { data, error } = await supabase
                .from('accounts')
                .insert([{
                    user_id: accountData.userId,
                    account_number: accountNumber,
                    first_name: accountData.firstName,
                    last_name: accountData.lastName,
                    email: accountData.email,
                    phone: accountData.phone,
                    balance: accountData.initialDeposit || 0,
                    type: accountData.type || 'courant',
                    status: 'active'
                }])
                .select()
                .single();
            
            if (error) throw error;
            
            return {
                id: data.id,
                userId: data.user_id,
                accountNumber: data.account_number,
                firstName: data.first_name,
                lastName: data.last_name,
                email: data.email,
                phone: data.phone,
                balance: parseFloat(data.balance),
                type: data.type,
                status: data.status,
                createdAt: data.created_at,
                updatedAt: data.updated_at
            };
        } catch (error) {
            console.error('❌ Erreur création compte:', error);
            throw error;
        }
    }
    
    // Récupérer les comptes d'un utilisateur
    static async findByUserId(userId) {
        try {
            const { data, error } = await supabase
                .from('accounts')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            
            return data.map(account => ({
                id: account.id,
                userId: account.user_id,
                accountNumber: account.account_number,
                firstName: account.first_name,
                lastName: account.last_name,
                email: account.email,
                phone: account.phone,
                balance: parseFloat(account.balance),
                type: account.type,
                status: account.status,
                createdAt: account.created_at,
                updatedAt: account.updated_at
            }));
        } catch (error) {
            console.error('❌ Erreur findByUserId:', error);
            return [];
        }
    }
    
    // Récupérer tous les comptes (admin)
    static async findAll(filters = {}) {
        try {
            let query = supabase
                .from('accounts')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (filters.status) {
                query = query.eq('status', filters.status);
            }
            if (filters.type) {
                query = query.eq('type', filters.type);
            }
            
            const { data, error } = await query;
            
            if (error) throw error;
            
            return data.map(account => ({
                id: account.id,
                userId: account.user_id,
                accountNumber: account.account_number,
                firstName: account.first_name,
                lastName: account.last_name,
                email: account.email,
                phone: account.phone,
                balance: parseFloat(account.balance),
                type: account.type,
                status: account.status,
                createdAt: account.created_at,
                updatedAt: account.updated_at
            }));
        } catch (error) {
            console.error('❌ Erreur findAll:', error);
            return [];
        }
    }
    
    // Trouver un compte par ID
    static async findById(id) {
        try {
            const { data, error } = await supabase
                .from('accounts')
                .select('*')
                .eq('id', id)
                .single();
            
            if (error) throw error;
            
            if (!data) return null;
            
            return {
                id: data.id,
                userId: data.user_id,
                accountNumber: data.account_number,
                firstName: data.first_name,
                lastName: data.last_name,
                email: data.email,
                phone: data.phone,
                balance: parseFloat(data.balance),
                type: data.type,
                status: data.status,
                createdAt: data.created_at,
                updatedAt: data.updated_at
            };
        } catch (error) {
            console.error('❌ Erreur findById:', error);
            return null;
        }
    }
    
    // Mettre à jour un compte
    static async update(id, updateData) {
        try {
            const updateFields = {};
            if (updateData.balance !== undefined) updateFields.balance = updateData.balance;
            if (updateData.status !== undefined) updateFields.status = updateData.status;
            if (updateData.firstName !== undefined) updateFields.first_name = updateData.firstName;
            if (updateData.lastName !== undefined) updateFields.last_name = updateData.lastName;
            if (updateData.phone !== undefined) updateFields.phone = updateData.phone;
            
            const { data, error } = await supabase
                .from('accounts')
                .update(updateFields)
                .eq('id', id)
                .select()
                .single();
            
            if (error) throw error;
            
            return {
                id: data.id,
                userId: data.user_id,
                accountNumber: data.account_number,
                firstName: data.first_name,
                lastName: data.last_name,
                email: data.email,
                phone: data.phone,
                balance: parseFloat(data.balance),
                type: data.type,
                status: data.status,
                createdAt: data.created_at,
                updatedAt: data.updated_at
            };
        } catch (error) {
            console.error('❌ Erreur update:', error);
            return null;
        }
    }
}

module.exports = Account;