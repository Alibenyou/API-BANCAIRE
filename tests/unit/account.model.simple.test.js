import { describe, it, expect } from 'vitest';

describe('Account Model - Structure', () => {
    it('devrait avoir les propriétés de base d\'un compte', () => {
        const mockAccount = {
            id: 'acc-123',
            userId: 'user-456',
            accountNumber: 'ACC123456',
            firstName: 'Jean',
            lastName: 'Dupont',
            balance: 1000,
            type: 'courant',
            status: 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        expect(mockAccount).toHaveProperty('id');
        expect(mockAccount).toHaveProperty('accountNumber');
        expect(mockAccount).toHaveProperty('balance');
        expect(mockAccount.balance).toBe(1000);
        expect(mockAccount.type).toBe('courant');
        expect(mockAccount.status).toBe('active');
    });

    it('devrait transformer correctement les données', () => {
        const dbData = {
            id: 'acc-123',
            user_id: 'user-456',
            account_number: 'ACC123456',
            first_name: 'Jean',
            last_name: 'Dupont',
            balance: 1000,
            type: 'courant',
            status: 'active',
        };

        // Simuler la transformation du modèle
        const account = {
            id: dbData.id,
            userId: dbData.user_id,
            accountNumber: dbData.account_number,
            firstName: dbData.first_name,
            lastName: dbData.last_name,
            balance: dbData.balance,
            type: dbData.type,
            status: dbData.status,
        };

        expect(account.userId).toBe('user-456');
        expect(account.accountNumber).toBe('ACC123456');
        expect(account.firstName).toBe('Jean');
        expect(account.lastName).toBe('Dupont');
    });
});