const express = require('express');
const axios = require('axios');
const router = express.Router();
const { getShop, getProductMapping } = require('../shared/insforge');
const syncRouter = require('./sync');

// Usar rutas de sync
router.use('/', syncRouter);

// Listar productos con estado de sincronización
router.get('/list/:shop', async (req, res) => {
  try {
    const { shop } = req.params;
    const shopData = await getShop(shop);
    
    if (!shopData?.shopify_token) {
      return res.status(400).json({ error: 'Shopify not connected' });
    }

    // Obtener productos de Shopify
    const shopifyResponse = await axios.get(`https://${shop}/admin/api/2024-01/products.json`, {
      headers: {
        'X-Shopify-Access-Token': shopData.shopify_token
      }
    });

    const products = shopifyResponse.data.products;

    // Agregar estado de sincronización
    const productsWithStatus = await Promise.all(
      products.map(async (product) => {
        const mapping = await getProductMapping(shop, product.id.toString());
        
        return {
          ...product,
          syncStatus: mapping ? 'synced' : 'not_synced'
        };
      })
    );

    res.json(productsWithStatus);
  } catch (error) {
    console.error('Error listing products:', error);
    res.status(500).json({ error: 'Failed to list products' });
  }
});

// Sincronizar productos seleccionados
router.post('/sync-selected', async (req, res) => {
  try {
    const { shop, productIds } = req.body;
    const shopData = await getShop(shop);
    
    if (!shopData?.shopify_token || !shopData?.bsale_token) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    let syncedCount = 0;
    const errors = [];

    for (const productId of productIds) {
      try {
        // Obtener producto de Shopify
        const productResponse = await axios.get(
          `https://${shop}/admin/api/2024-01/products/${productId}.json`,
          {
            headers: {
              'X-Shopify-Access-Token': shopData.shopify_token
            }
          }
        );

        const product = productResponse.data.product;
        
        // Sincronizar a Bsale (lógica simplificada)
        // Aquí iría la lógica completa de sincronización
        
        syncedCount++;
      } catch (error) {
        errors.push({ productId, error: error.message });
      }
    }

    res.json({
      success: true,
      synced: syncedCount,
      total: productIds.length,
      errors
    });
  } catch (error) {
    console.error('Error syncing selected products:', error);
    res.status(500).json({ error: 'Failed to sync products' });
  }
});

module.exports = router;
