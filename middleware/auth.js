const supabase = require('../config/supabase');

/**
 * Middleware d'authentification
 * Vérifie que l'utilisateur est connecté via le token JWT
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

        // Vérifier le token avec Supabase
        const { data, error } = await supabase.auth.getUser(token);

        if (error) {
            console.error('❌ Erreur vérification token:', error);
            return res.status(401).json({ 
                error: 'Token invalide ou expiré' 
            });
        }

        // Ajouter l'utilisateur à la requête pour les prochains middlewares
        req.user = {
            id: data.user.id,
            email: data.user.email,
            firstName: data.user.user_metadata?.first_name || '',
            lastName: data.user.user_metadata?.last_name || '',
            phone: data.user.user_metadata?.phone || ''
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