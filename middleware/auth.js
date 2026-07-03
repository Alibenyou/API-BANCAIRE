const supabase = require('../config/supabase');

/**
 * Middleware d'authentification
 * Vérifie que l'utilisateur est connecté via le token JWT
 * et récupère son rôle (admin/user)
 */
const authenticate = async (req, res, next) => {
    try {
        // Récupérer le token du header Authorization
        const authHeader = req.headers.authorization;
        
        if (!authHeader) {
            return res.status(401).json({ 
                error: 'Token d\'authentification requis' 
            });
        }

        // Format: "Bearer TOKEN"
        const token = authHeader.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ 
                error: 'Token d\'authentification invalide' 
            });
        }

        // 1. Vérifier le token avec Supabase
        const { data, error } = await supabase.auth.getUser(token);

        if (error) {
            console.error('❌ Erreur vérification token:', error);
            return res.status(401).json({ 
                error: 'Token invalide ou expiré' 
            });
        }

        // 2. Récupérer le rôle de l'utilisateur depuis la table user_roles
        const { data: roleData, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', data.user.id)
            .maybeSingle(); // Utiliser maybeSingle() pour éviter l'erreur si aucune ligne

        if (roleError) {
            console.error('❌ Erreur récupération rôle:', roleError);
            // On continue avec le rôle par défaut 'user'
        }

        // 3. Ajouter l'utilisateur à la requête avec son rôle
        req.user = {
            id: data.user.id,
            email: data.user.email,
            firstName: data.user.user_metadata?.first_name || '',
            lastName: data.user.user_metadata?.last_name || '',
            phone: data.user.user_metadata?.phone || '',
            role: roleData?.role || 'user', // ← ICI roleData est bien défini
        };

        next();

    } catch (error) {
        console.error('❌ Erreur authentification:', error);
        res.status(500).json({ 
            error: 'Erreur lors de l\'authentification' 
        });
    }
};

module.exports = { authenticate };