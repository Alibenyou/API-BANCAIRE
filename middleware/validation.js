// Validation pour la création de compte
const validateCreateAccount = (req, res, next) => {
  const { firstName, lastName, email, phone, initialDeposit } = req.body;
  
  const errors = [];
  
  if (!firstName || firstName.length < 2) {
    errors.push('Le prénom est requis (minimum 2 caractères)');
  }
  
  if (!lastName || lastName.length < 2) {
    errors.push('Le nom est requis (minimum 2 caractères)');
  }
  
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    errors.push('Email valide est requis');
  }
  
  if (!phone || phone.length < 8) {
    errors.push('Téléphone valide est requis');
  }
  
  if (initialDeposit && (initialDeposit < 0 || isNaN(initialDeposit))) {
    errors.push('Le dépôt initial doit être un nombre positif');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  
  next();
};

module.exports = { validateCreateAccount };