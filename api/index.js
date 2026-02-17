const express = require('express');
const cors = require('cors');
const shopifyAuth = require('./auth/shopify');
const bsaleAuth = require('./auth/bsale');
const products = require('./products');
const orders = require('./orders');
const webhooks = require('./webhooks');
const sync = require('./sync');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true
}));

// Webhooks necesitan raw body para verificación
app.use('/api/webhooks', webhooks);

app.use(express.json());

// Rutas
app.use('/api/auth/shopify', shopifyAuth);
app.use('/api/auth/bsale', bsaleAuth);
app.use('/api/products', products);
app.use('/api/orders', orders);
app.use('/api/sync', sync);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = app;