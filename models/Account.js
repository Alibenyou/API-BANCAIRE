const supabase = require('../config/supabase');
const { v4: uuidv4 } = require('uuid');

class Account {
    // Créer un nouveau compte
    static async create(accountData) {
        try {
            const accountNumber = `ACC${Date.now()}${Math.floor(Math.random() * 1000)}`;
            
            const { data, error } = await supabase
                .from('accounts')
                .insert([{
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
            
            // Transformer les données pour correspondre à l'ancien format
            return {
                id: data.id,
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
    
    // Lister tous les comptes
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
            console.error('❌ Erreur lecture comptes:', error);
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
            console.error('❌ Erreur recherche compte:', error);
            return null;
        }
    }
    
    // Trouver par email
    static async findByEmail(email) {
        try {
            const { data, error } = await supabase
                .from('accounts')
                .select('*')
                .eq('email', email)
                .single();
            
            if (error && error.code !== 'PGRST116') throw error;
            
            if (!data) return null;
            
            return {
                id: data.id,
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
            console.error('❌ Erreur recherche par email:', error);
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
            console.error('❌ Erreur mise à jour:', error);
            return null;
        }
    }
    
    // Supprimer un compte (soft delete)
    static async delete(id) {
        return this.update(id, { status: 'closed' });
    }
}

module.exports = Account;