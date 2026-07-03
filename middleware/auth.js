
/**
 * Middleware d'authentification
 * Vérifie que l'utilisateur est connecté via le token JWT
 * et récupère son rôle (admin/user)
 */
const supabase = require('../config/supabase');

const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ error: 'Token requis' });
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({ error: 'Token invalide' });
        }

        // 1. Vérifier le token
        const { data, error } = await supabase.auth.getUser(token);
        if (error) {
            return res.status(401).json({ error: 'Token invalide ou expiré' });
        }

        // 2. Récupérer le rôle DEPUIS LA BASE DE DONNÉES
        const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', data.user.id)
            .maybeSingle();

        // 3. Ajouter l'utilisateur à req.user AVEC LE RÔLE
        req.user = {
            id: data.user.id,
            email: data.user.email,
            firstName: data.user.user_metadata?.first_name || '',
            lastName: data.user.user_metadata?.last_name || '',
            role: roleData?.role || 'user', // ← ICI, doit être 'admin'
        };

        console.log(`👤 Auth: ${req.user.email}, Rôle: ${req.user.role}`); // ← LOG IMPORTANT

        next();

    } catch (error) {
        console.error('❌ Erreur authentification:', error);
        res.status(500).json({ error: 'Erreur lors de l\'authentification' });
    }
};

module.exports = { authenticate };;