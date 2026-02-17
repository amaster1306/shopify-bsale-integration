const express = require('express');
const axios = require('axios');
const router = express.Router();
const { getShop, createSyncLog, updateProductMapping, getProductMapping } = require('../../shared/insforge');

// Sincronizar productos de Shopify a Bsale
router.post('/sync-to-bsale', async (req, res) => {
  try {
    const { shop } = req.body;
    const shopData = await getShop(shop);
    
    if (!shopData?.shopify_token || !shopData?.bsale_token) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    // Obtener productos de Shopify
    const shopifyResponse = await axios.get(`https://${shop}/admin/api/2024-01/products.json`, {
      headers: {
        'X-Shopify-Access-Token': shopData.shopify_token
      }
    });

    const products = shopifyResponse.data.products;
    let syncedCount = 0;

    // Sincronizar cada producto a Bsale
    for (const product of products) {
      try {
        // Verificar si ya existe en Bsale
        const existingProduct = await findBsaleProduct(product, shopData.bsale_token);
        
        if (!existingProduct) {
          // Crear producto en Bsale
          const bsaleProduct = await createBsaleProduct(product, shopData.bsale_token);
          
          // Guardar mapeo
          await updateProductMapping(shop, {
            shopify_product_id: product.id.toString(),
            bsale_product_id: bsaleProduct.id,
            sync_status: 'synced'
          });
          
          syncedCount++;
        }
      } catch (error) {
        console.error(`Error syncing product ${product.id}:`, error);
      }
    }

    // Registrar log
    await createSyncLog(shop, 'products_to_bsale', 'success', {
      total: products.length,
      synced: syncedCount
    });

    res.json({
      success: true,
      message: `Synced ${syncedCount} of ${products.length} products`
    });
  } catch (error) {
    console.error('Error syncing products:', error);
    res.status(500).json({ error: 'Failed to sync products' });
  }
});

// Actualizar stock de Bsale
router.post('/update-stock', async (req, res) => {
  try {
    const { shop, productId, variantId, quantity } = req.body;
    const shopData = await getShop(shop);
    
    if (!shopData?.bsale_token) {
      return res.status(400).json({ error: 'Bsale not connected' });
    }

    // Obtener mapping del producto
    const mapping = await getProductMapping(shop, productId, variantId);
    
    if (!mapping?.bsale_variant_id) {
      return res.status(404).json({ error: 'Product not mapped' });
    }

    // Actualizar stock en Bsale
    await axios.put(`https://api.bsale.io/v1/variants/${mapping.bsale_variant_id}.json`, {
      stock: quantity
    }, {
      headers: {
        'access_token': shopData.bsale_token
      }
    });

    res.json({ success: true, message: 'Stock updated successfully' });
  } catch (error) {
    console.error('Error updating stock:', error);
    res.status(500).json({ error: 'Failed to update stock' });
  }
});

async function findBsaleProduct(shopifyProduct, bsaleToken) {
  // Buscar producto en Bsale por SKU o nombre
  const response = await axios.get(`https://api.bsale.io/v1/products.json`, {
    params: {
      name: shopifyProduct.title,
      limit: 1
    },
    headers: {
      'access_token': bsaleToken
    }
  });
  
  return response.data.items?.[0];
}

async function createBsaleProduct(shopifyProduct, bsaleToken) {
  // Crear producto en Bsale
  const response = await axios.post(`https://api.bsale.io/v1/products.json`, {
    name: shopifyProduct.title,
    description: shopifyProduct.body_html,
    sku: shopifyProduct.variants[0]?.sku,
    price: shopifyProduct.variants[0]?.price,
    cost: shopifyProduct.variants[0]?.cost,
    // ... otros campos
  }, {
    headers: {
      'access_token': bsaleToken
    }
  });
  
  return response.data;
}

module.exports = router;