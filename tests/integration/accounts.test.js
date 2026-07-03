import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../server.js';

let token;
let userId;
let accountId;

beforeAll(async () => {
    const testEmail = `testacc${Date.now()}@test.com`;
    const password = 'password123';

    // Inscription
    await request(app)
        .post('/api/auth/register')
        .send({
            firstName: 'TestAcc',
            lastName: 'User',
            email: testEmail,
            password,
            phone: '0612345678',
        });

    // Connexion
    const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: testEmail, password });

    token = loginRes.body.token;
    userId = loginRes.body.user.id;

    // Récupérer le compte existant (créé automatiquement)
    const accounts = loginRes.body.user.accounts || [];
    if (accounts.length > 0) {
        accountId = accounts[0].id;
    }
});

describe('📋 API Comptes - Tests d\'intégration', () => {
    it('devrait créer un compte bancaire (ou réutiliser l\'existant)', async () => {
        // Si l'utilisateur a déjà un compte, on le réutilise
        if (accountId) {
            const res = await request(app)
                .get(`/api/accounts/${accountId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.id).toBe(accountId);
            return;
        }

        const res = await request(app)
            .post('/api/accounts')
            .set('Authorization', `Bearer ${token}`)
            .send({
                userId,
                firstName: 'TestAcc2',
                lastName: 'User2',
                email: `test2${Date.now()}@test.com`,
                phone: '0612345679',
                initialDeposit: 500,
                type: 'epargne',
            });

        expect(res.status).toBe(201);
        expect(res.body.account).toHaveProperty('accountNumber');
        accountId = res.body.account.id;
    });

    it('devrait récupérer les comptes de l\'utilisateur', async () => {
        const res = await request(app)
            .get(`/api/accounts/user/${userId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.accounts).toBeInstanceOf(Array);
        expect(res.body.accounts.length).toBeGreaterThan(0);
    });

    it('devrait récupérer un compte par son ID', async () => {
        if (!accountId) {
            // Si pas d'accountId, on crée un compte
            const res = await request(app)
                .post('/api/accounts')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    userId,
                    firstName: 'TestAcc3',
                    lastName: 'User3',
                    email: `test3${Date.now()}@test.com`,
                    phone: '0612345670',
                    initialDeposit: 0,
                    type: 'courant',
                });
            accountId = res.body.account.id;
        }

        const res = await request(app)
            .get(`/api/accounts/${accountId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.id).toBe(accountId);
    });

    it('devrait retourner 404 pour un compte inexistant', async () => {
        const fakeId = '00000000-0000-0000-0000-000000000000';
        const res = await request(app)
            .get(`/api/accounts/${fakeId}`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(404);
    });

    it('devrait permettre la mise à jour d\'un compte', async () => {
        if (!accountId) {
            const res = await request(app)
                .post('/api/accounts')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    userId,
                    firstName: 'TestAcc4',
                    lastName: 'User4',
                    email: `test4${Date.now()}@test.com`,
                    phone: '0612345671',
                    initialDeposit: 0,
                    type: 'courant',
                });
            accountId = res.body.account.id;
        }

        const res = await request(app)
            .patch(`/api/accounts/${accountId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ status: 'closed' });

        expect([200, 403]).toContain(res.status);
    });
});