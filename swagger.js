const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Bancaire - Documentation',
            version: '1.0.0',
            description: 'API pour les opérations bancaires (dépôts, retraits, gestion de comptes)',
            contact: {
                name: 'Support API',
                email: 'support@banque.com'
            }
        },
        servers: [
            {
                url: process.env.RENDER_EXTERNAL_URL || 'http://localhost:3000',
                description: 'Serveur de production'
            }
        ],
        components: {
            schemas: {
                Account: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        accountNumber: { type: 'string', example: 'ACC123456789' },
                        firstName: { type: 'string', example: 'Jean' },
                        lastName: { type: 'string', example: 'Dupont' },
                        email: { type: 'string', format: 'email', example: 'jean@email.com' },
                        phone: { type: 'string', example: '0612345678' },
                        balance: { type: 'number', example: 10000 },
                        type: { type: 'string', enum: ['courant', 'epargne'] },
                        status: { type: 'string', enum: ['active', 'closed'] },
                        createdAt: { type: 'string', format: 'date-time' }
                    }
                },
                Transaction: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        accountId: { type: 'string', format: 'uuid' },
                        type: { type: 'string', enum: ['DEPOSIT', 'WITHDRAWAL'] },
                        amount: { type: 'number', example: 5000 },
                        oldBalance: { type: 'number' },
                        newBalance: { type: 'number' },
                        description: { type: 'string' },
                        date: { type: 'string', format: 'date-time' }
                    }
                },
                Error: {
                    type: 'object',
                    properties: {
                        error: { type: 'string' }
                    }
                }
            }
        },
        tags: [
            { name: 'Comptes', description: 'Gestion des comptes bancaires' },
            { name: 'Transactions', description: 'Opérations de dépôt et retrait' }
        ]
    },
    apis: ['./server.js', './routes/*.js'], // Chemins vers vos fichiers avec annotations
};

const swaggerSpec = swaggerJsdoc(options);

function setupSwagger(app) {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    console.log('📚 Documentation Swagger disponible sur /api-docs');
}

module.exports = setupSwagger;