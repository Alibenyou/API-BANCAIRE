const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Définir le chemin absolu pour database.json
const DB_PATH = path.join(process.cwd(), 'data', 'database.json');

// Fonction pour s'assurer que le dossier data existe
const ensureDataDirectory = () => {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    console.log('📁 Création du dossier data...');
    fs.mkdirSync(dataDir, { recursive: true });
  }
};

// Initialiser la base de données
const initDB = () => {
  try {
    ensureDataDirectory();
    
    if (!fs.existsSync(DB_PATH)) {
      console.log('📄 Création du fichier database.json...');
      const initialData = { accounts: [] };
      fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf8');
      console.log('✅ Base de données initialisée avec succès');
    }
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de la DB:', error.message);
    throw error;
  }
};

const readDB = () => {
  try {
    initDB();
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Erreur de lecture DB:', error.message);
    return { accounts: [] };
  }
};

const writeDB = (data) => {
  try {
    ensureDataDirectory();
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    console.log('✅ Données sauvegardées avec succès');
  } catch (error) {
    console.error('❌ Erreur d\'écriture DB:', error.message);
    throw error;
  }
};

class Account {
  // Créer un nouveau compte
  static create(accountData) {
    try {
      const db = readDB();
      
      const newAccount = {
        id: uuidv4(),
        accountNumber: `ACC${Date.now()}${Math.floor(Math.random() * 1000)}`,
        firstName: accountData.firstName,
        lastName: accountData.lastName,
        email: accountData.email,
        phone: accountData.phone,
        balance: Number(accountData.initialDeposit) || 0,
        type: accountData.type || 'courant',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      db.accounts.push(newAccount);
      writeDB(db);
      
      return newAccount;
    } catch (error) {
      console.error('❌ Erreur création compte:', error);
      throw new Error(`Impossible de créer le compte: ${error.message}`);
    }
  }
  
  // Lister tous les comptes
  static findAll(filters = {}) {
    try {
      const db = readDB();
      let accounts = db.accounts || [];
      
      // Filtrage optionnel
      if (filters.status) {
        accounts = accounts.filter(acc => acc.status === filters.status);
      }
      if (filters.type) {
        accounts = accounts.filter(acc => acc.type === filters.type);
      }
      
      return accounts;
    } catch (error) {
      console.error('❌ Erreur lecture comptes:', error);
      return [];
    }
  }
  
  // Trouver un compte par ID
  static findById(id) {
    try {
      const db = readDB();
      return db.accounts.find(acc => acc.id === id);
    } catch (error) {
      console.error('❌ Erreur recherche compte:', error);
      return null;
    }
  }
  
  // Trouver par numéro de compte
  static findByAccountNumber(accountNumber) {
    try {
      const db = readDB();
      return db.accounts.find(acc => acc.accountNumber === accountNumber);
    } catch (error) {
      console.error('❌ Erreur recherche par numéro:', error);
      return null;
    }
  }
  
  // Mettre à jour un compte
  static update(id, updateData) {
    try {
      const db = readDB();
      const index = db.accounts.findIndex(acc => acc.id === id);
      
      if (index === -1) return null;
      
      db.accounts[index] = {
        ...db.accounts[index],
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      
      writeDB(db);
      return db.accounts[index];
    } catch (error) {
      console.error('❌ Erreur mise à jour:', error);
      return null;
    }
  }
  
  // Supprimer un compte (soft delete)
  static delete(id) {
    return this.update(id, { status: 'closed' });
  }
}

// Initialiser la DB au démarrage
initDB();

module.exports = Account;