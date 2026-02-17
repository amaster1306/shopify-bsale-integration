const express = require('express');
const axios = require('axios');
const router = express.Router();
const { getShop } = require('../shared/insforge');
const generateRouter = require('./generate-document');

// Usar rutas de generación de documentos
router.use('/', generateRouter);

// Listar órdenes
router.get('/list/:shop', async (req, res) => {
  try {
    const { shop } = req.params;
    const shopData = await getShop(shop);
    
    if (!shopData?.shopify_token) {
      return res.status(400).json({ error: 'Shopify not connected' });
    }

    // Obtener órdenes de Shopify
    const ordersResponse = await axios.get(`https://${shop}/admin/api/2024-01/orders.json`, {
      params: {
        status: 'any',
        limit: 50
      },
      headers: {
        'X-Shopify-Access-Token': shopData.shopify_token
      }
    });

    const orders = ordersResponse.data.orders;

    // Obtener metafields para verificar documentos de Bsale
    const ordersWithDocuments = await Promise.all(
      orders.map(async (order) => {
        try {
          const metafieldsResponse = await axios.get(
            `https://${shop}/admin/api/2024-01/orders/${order.id}/metafields.json`,
            {
              headers: {
                'X-Shopify-Access-Token': shopData.shopify_token
              }
            }
          );

          const bsaleMetafield = metafieldsResponse.data.metafields.find(
            m => m.namespace === 'bsale' && m.key === 'document'
          );

          return {
            ...order,
            bsaleDocument: bsaleMetafield ? JSON.parse(bsaleMetafield.value) : null
          };
        } catch (error) {
          return { ...order, bsaleDocument: null };
        }
      })
    );

    res.json(ordersWithDocuments);
  } catch (error) {
    console.error('Error listing orders:', error);
    res.status(500).json({ error: 'Failed to list orders' });
  }
});

module.exports = router;
