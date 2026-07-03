import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../server.js';

const TEST_EMAIL = `transac${Date.now()}@test.com`;
const TEST_PASSWORD = 'password123';
let token;
let accountId;

beforeAll(async () => {
    // 1. Inscription
    await request(app)
        .post('/api/auth/register')
        .send({
            firstName: 'Transac',
            lastName: 'Test',
            email: TEST_EMAIL,
            password: TEST_PASSWORD,
            phone: '0612345678'
        });

    // 2. Connexion
    const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
            email: TEST_EMAIL,
            password: TEST_PASSWORD
        });

    token = loginRes.body.token;
    const accounts = loginRes.body.user.accounts || [];
    if (accounts.length > 0) {
        accountId = accounts[0].id;
    }
});

describe('💰 Tests des transactions', () => {
    it('devrait faire un dépôt', async () => {
        if (!accountId) {
            // Créer un compte si nécessaire
            const createRes = await request(app)
                .post('/api/accounts')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    firstName: 'Transac',
                    lastName: 'Test',
                    email: TEST_EMAIL,
                    phone: '0612345678',
                    initialDeposit: 0,
                    type: 'courant'
                });
            accountId = createRes.body.account.id;
        }

        const res = await request(app)
            .post('/api/transactions/deposit')
            .set('Authorization', `Bearer ${token}`)
            .send({
                accountId,
                amount: 10000,
                description: 'Dépôt test'
            });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.transaction.newBalance).toBe(10000);
    });

    it('devrait faire un retrait', async () => {
        const res = await request(app)
            .post('/api/transactions/withdraw')
            .set('Authorization', `Bearer ${token}`)
            .send({
                accountId,
                amount: 4000,
                description: 'Retrait test'
            });

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.transaction.newBalance).toBe(6000);
    });

    it('devrait refuser un retrait > solde', async () => {
        const res = await request(app)
            .post('/api/transactions/withdraw')
            .set('Authorization', `Bearer ${token}`)
            .send({
                accountId,
                amount: 999999,
                description: 'Retrait impossible'
            });

        expect(res.status).toBe(400);
        expect(res.body.error).toContain('Solde insuffisant');
    });

    it('devrait récupérer l\'historique', async () => {
        const res = await request(app)
            .get(`/api/transactions/history/${accountId}?limit=10`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.transactions).toBeInstanceOf(Array);
        expect(res.body.transactions.length).toBeGreaterThanOrEqual(2);
        expect(res.body.currentBalance).toBe(6000);
    });
});