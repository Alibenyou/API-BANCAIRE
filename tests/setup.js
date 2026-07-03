import { beforeAll } from 'vitest';
import request from 'supertest';
import app from '../server.js';

// Créer un utilisateur de test frais pour chaque test
let testUser = null;

beforeAll(async () => {
    const email = `test${Date.now()}@test.com`;
    const password = 'password123';

    // Inscription
    await request(app)
        .post('/api/auth/register')
        .send({
            firstName: 'Test',
            lastName: 'User',
            email,
            password,
            phone: '0612345678',
        });

    // Connexion
    const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email, password });

    testUser = loginRes.body;
});

export { testUser };