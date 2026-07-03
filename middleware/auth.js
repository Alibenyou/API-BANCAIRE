const supabase = require('../config/supabase');

/**
 * Middleware d'authentification
 * Vérifie que l'utilisateur est connecté via le token JWT
 * et récupère son rôle (admin/user) avec fallback par email
 */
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

        // 1. Vérifier le token avec Supabase
        const { data, error } = await supabase.auth.getUser(token);
        if (error) {
            console.error('❌ Erreur vérification token:', error);
            return res.status(401).json({ error: 'Token invalide ou expiré' });
        }

        // 2. Récupérer le rôle depuis la table user_roles
        const { data: roleData, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', data.user.id)
            .maybeSingle();

        if (roleError) {
            console.error('❌ Erreur récupération rôle:', roleError);
        }

        // 3. Déterminer le rôle (avec fallback par email)
        let userRole = roleData?.role || 'user';

        // 🔥 FALLBACK PAR EMAIL (comme dans login)
        const adminEmails = ['aliyoussoufali235@gmail.com'];
        if (adminEmails.includes(data.user.email)) {
            userRole = 'admin';
            console.log(`✅ Rôle 'admin' attribué par fallback email pour: ${data.user.email}`);
        }

        // 4. Ajouter l'utilisateur à req.user AVEC LE RÔLE
        req.user = {
            id: data.user.id,
            email: data.user.email,
            firstName: data.user.user_metadata?.first_name || '',
            lastName: data.user.user_metadata?.last_name || '',
            phone: data.user.user_metadata?.phone || '',
            role: userRole, // ← Maintenant correct
        };

        console.log(`👤 Auth: ${req.user.email}, Rôle: ${req.user.role}`);

        next();

    } catch (error) {
        console.error('❌ Erreur authentification:', error);
        res.status(500).json({ error: 'Erreur lors de l\'authentification' });
    }
};

module.exports = { authenticate };