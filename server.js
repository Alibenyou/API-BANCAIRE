const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const accountRoutes = require('./routes/accountRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const setupSwagger = require('./swagger');
const { authenticate } = require('./middleware/auth'); // 👈 NOUVEAU

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARE
// ============================================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger
app.use((req, res, next) => {
    console.log(`📨 ${req.method} ${req.url}`);
    next();
});

// ============================================
// SWAGGER (Documentation)
// ============================================

setupSwagger(app);

// ============================================
// ROUTES D'AUTHENTIFICATION
// ============================================

const supabase = require('./config/supabase');

// === INSCRIPTION ===
app.post('/api/auth/register', async (req, res) => {
    try {
        const { firstName, lastName, phone, email, password } = req.body;

        // Validation
        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({
                error: 'Tous les champs sont requis : firstName, lastName, email, password'
            });
        }

        // 1. Créer l'utilisateur dans Supabase Auth
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    first_name: firstName,
                    last_name: lastName,
                    phone: phone || ''
                }
            }
        });

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        // 2. Créer le compte bancaire associé
        const accountNumber = `ACC${Date.now()}${Math.floor(Math.random() * 1000)}`;

        const { error: accountError } = await supabase
            .from('accounts')
            .insert([{
                user_id: data.user.id,
                account_number: accountNumber,
                first_name: firstName,
                last_name: lastName,
                email: email,
                phone: phone || '',
                balance: 0,
                type: 'courant',
                status: 'active'
            }]);

        if (accountError) {
            console.error('❌ Erreur création compte bancaire:', accountError);
            // Ne pas bloquer l'inscription
        }

        res.status(201).json({
            success: true,
            message: 'Inscription réussie ! Votre compte bancaire a été créé.',
            user: {
                id: data.user.id,
                email: data.user.email,
                firstName,
                lastName
            }
        });

    } catch (error) {
        console.error('❌ Erreur inscription:', error);
        res.status(500).json({ error: 'Erreur lors de l\'inscription' });
    }
});

// === CONNEXION ===
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: 'Email et mot de passe requis'
            });
        }

        // Authentifier avec Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            return res.status(401).json({ error: error.message || 'Identifiants invalides' });
        }

        // Récupérer les comptes bancaires de l'utilisateur
        const { data: accounts, error: accountsError } = await supabase
            .from('accounts')
            .select('*')
            .eq('user_id', data.user.id);

        if (accountsError) {
            console.error('❌ Erreur récupération comptes:', accountsError);
        }

        // Récupérer le rôle (admin ou user)
        const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', data.user.id)
            .single();

        const user = {
            id: data.user.id,
            email: data.user.email,
            firstName: data.user.user_metadata?.first_name || '',
            lastName: data.user.user_metadata?.last_name || '',
            phone: data.user.user_metadata?.phone || '',
            role: roleData?.role || 'user',
            accounts: accounts || []
        };

        res.json({
            success: true,
            token: data.session.access_token,
            user
        });

    } catch (error) {
        console.error('❌ Erreur login:', error);
        res.status(500).json({ error: 'Erreur lors de la connexion' });
    }
});

// === VÉRIFICATION DU TOKEN ===
app.post('/api/auth/verify', async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(401).json({ error: 'Token requis' });
        }

        const { data, error } = await supabase.auth.getUser(token);

        if (error) {
            return res.status(401).json({ error: 'Token invalide' });
        }

        res.json({
            valid: true,
            user: data.user
        });

    } catch (error) {
        console.error('❌ Erreur vérification:', error);
        res.status(500).json({ error: 'Erreur de vérification' });
    }
});

// ============================================
// ROUTES PROTÉGÉES (Avec authentification)
// ============================================

// Récupérer les comptes d'un utilisateur spécifique
app.get('/api/accounts/user/:userId', authenticate, async (req, res) => {
    try {
        const { userId } = req.params;

        // Vérifier que l'utilisateur demande ses propres comptes
        if (req.user.id !== userId) {
            return res.status(403).json({ error: 'Accès non autorisé' });
        }

        const { data: accounts, error } = await supabase
            .from('accounts')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            total: accounts.length,
            accounts: accounts
        });

    } catch (error) {
        console.error('❌ Erreur récupération comptes:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des comptes' });
    }
});

// ============================================
// ROUTES PRINCIPALES
// ============================================

app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', transactionRoutes);

// ============================================
// ROUTES PUBLIQUES
// ============================================

app.get('/', (req, res) => {
    res.json({
        message: 'API Bancaire - Bienvenue !',
        documentation: '/api-docs',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login',
                verify: 'POST /api/auth/verify'
            },
            accounts: {
                create: 'POST /api/accounts',
                list: 'GET /api/accounts',
                userAccounts: 'GET /api/accounts/user/:userId',
                update: 'PATCH /api/accounts/:id'
            },
            transactions: {
                deposit: 'POST /api/transactions/deposit',
                withdraw: 'POST /api/transactions/withdraw',
                balance: 'GET /api/transactions/balance/:accountId',
                history: 'GET /api/transactions/history/:accountId'
            }
        }
    });
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ============================================
// GESTION DES ERREURS
// ============================================

app.use((req, res) => {
    res.status(404).json({ error: 'Route non trouvée' });
});

app.use((err, req, res, next) => {
    console.error('❌ Erreur globale:', err);
    res.status(500).json({ error: 'Erreur interne du serveur' });
});

// ============================================
// DÉMARRAGE DU SERVEUR
// ============================================

app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📚 Documentation API: http://localhost:${PORT}/api-docs`);
    console.log(`🔐 Routes d'authentification: /api/auth/register, /api/auth/login`);
    console.log(`📊 Routes protégées: /api/accounts, /api/transactions`);
});