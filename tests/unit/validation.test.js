import { describe, it, expect } from 'vitest';

// Fonctions de validation (à placer dans un fichier partagé)
const validateAccount = (data) => {
    const errors = [];
    if (!data.firstName || data.firstName.length < 2) errors.push('Prénom requis');
    if (!data.lastName || data.lastName.length < 2) errors.push('Nom requis');
    if (!data.email || !/^\S+@\S+\.\S+$/.test(data.email)) errors.push('Email invalide');
    if (!data.phone || data.phone.length < 8) errors.push('Téléphone invalide');
    return { valid: errors.length === 0, errors };
};

const validateTransaction = (amount, balance) => {
    if (!amount || amount <= 0) return { valid: false, error: 'Montant invalide' };
    if (amount > balance) return { valid: false, error: 'Solde insuffisant' };
    return { valid: true };
};

describe('📋 Validation des comptes', () => {
    it('devrait valider un compte correct', () => {
        const result = validateAccount({
            firstName: 'Jean',
            lastName: 'Dupont',
            email: 'jean@email.com',
            phone: '0612345678'
        });
        expect(result.valid).toBe(true);
        expect(result.errors).toHaveLength(0);
    });

    it('devrait rejeter un compte sans prénom', () => {
        const result = validateAccount({
            firstName: '',
            lastName: 'Dupont',
            email: 'jean@email.com',
            phone: '0612345678'
        });
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Prénom requis');
    });

    it('devrait rejeter un email invalide', () => {
        const result = validateAccount({
            firstName: 'Jean',
            lastName: 'Dupont',
            email: 'pas-un-email',
            phone: '0612345678'
        });
        expect(result.valid).toBe(false);
        expect(result.errors).toContain('Email invalide');
    });
});

describe('💰 Validation des transactions', () => {
    it('devrait valider un montant positif', () => {
        const result = validateTransaction(1000, 5000);
        expect(result.valid).toBe(true);
    });

    it('devrait rejeter un montant négatif', () => {
        const result = validateTransaction(-500, 5000);
        expect(result.valid).toBe(false);
        expect(result.error).toBe('Montant invalide');
    });

    it('devrait rejeter un retrait > solde', () => {
        const result = validateTransaction(6000, 5000);
        expect(result.valid).toBe(false);
        expect(result.error).toBe('Solde insuffisant');
    });
});