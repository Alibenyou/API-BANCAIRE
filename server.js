const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const accountRoutes = require('./routes/accountRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration CORS pour accepter les requêtes du front-end
app.use(cors({
  origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'https://*.onrender.com'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', transactionRoutes);

// Route de test
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Bancaire - Bienvenue !',
    version: '1.0.0',
    endpoints: {
      accounts: '/api/accounts',
      transactions: '/api/transactions'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Gestion des erreurs
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

app.use((err, req, res, next) => {
  console.error('❌ Erreur globale:', err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
});