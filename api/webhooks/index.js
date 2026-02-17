const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { getShop, createSyncLog } = require('../shared/insforge');

// Verificar webhook de Shopify
function verifyWebhook(req, res, buf) {
  const hmac = req.get('X-Shopify-Hmac-Sha256');
  const hash = crypto
    .createHmac('sha256', process.env.SHOPIFY_API_SECRET)
    .update(buf)
    .digest('base64');
  
  return hmac === hash;
}

// Webhook de creación de orden
router.post('/orders/create', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    if (!verifyWebhook(req, res, req.body)) {
      return res.status(401).send('Unauthorized');
    }

    const order = JSON.parse(req.body.toString());
    const shop = req.get('X-Shopify-Shop-Domain');

    await createSyncLog(shop, 'order_created', 'received', {
      order_id: order.id,
      order_name: order.name
    });

    res.status(200).send('OK');
  } catch (error) {
    console.error('Error processing order webhook:', error);
    res.status(500).send('Error');
  }
});

// Webhook de actualización de producto
router.post('/products/update', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    if (!verifyWebhook(req, res, req.body)) {
      return res.status(401).send('Unauthorized');
    }

    const product = JSON.parse(req.body.toString());
    const shop = req.get('X-Shopify-Shop-Domain');

    await createSyncLog(shop, 'product_updated', 'received', {
      product_id: product.id,
      product_title: product.title
    });

    res.status(200).send('OK');
  } catch (error) {
    console.error('Error processing product webhook:', error);
    res.status(500).send('Error');
  }
});

module.exports = router;
