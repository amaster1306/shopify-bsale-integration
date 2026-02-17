const axios = require('axios');

const INSFORGE_API_URL = process.env.INSFORGE_API_URL;
const INSFORGE_API_KEY = process.env.INSFORGE_API_KEY;

const api = axios.create({
  baseURL: INSFORGE_API_URL,
  headers: {
    'Authorization': `Bearer ${INSFORGE_API_KEY}`,
    'Content-Type': 'application/json'
  }
});

// Obtener datos de una tienda
async function getShop(shopDomain) {
  try {
    const response = await api.get(`/shops?shop_domain=${shopDomain}`);
    return response.data[0] || null;
  } catch (error) {
    console.error('Error getting shop:', error);
    throw error;
  }
}

// Actualizar datos de una tienda
async function updateShop(shopDomain, data) {
  try {
    const shop = await getShop(shopDomain);
    
    if (shop) {
      const response = await api.patch(`/shops/${shop.id}`, data);
      return response.data;
    } else {
      const response = await api.post('/shops', {
        shop_domain: shopDomain,
        ...data
      });
      return response.data;
    }
  } catch (error) {
    console.error('Error updating shop:', error);
    throw error;
  }
}

// Crear log de sincronización
async function createSyncLog(shopDomain, syncType, status, details) {
  try {
    const shop = await getShop(shopDomain);
    
    if (shop) {
      await api.post('/sync_logs', {
        shop_id: shop.id,
        sync_type: syncType,
        status,
        details
      });
    }
  } catch (error) {
    console.error('Error creating sync log:', error);
  }
}

// Guardar mapeo de producto
async function updateProductMapping(shopDomain, mapping) {
  try {
    const shop = await getShop(shopDomain);
    
    if (shop) {
      const existing = await api.get(`/product_mapping?shop_id=${shop.id}&shopify_product_id=${mapping.shopify_product_id}`);
      
      if (existing.data[0]) {
        await api.patch(`/product_mapping/${existing.data[0].id}`, {
          ...mapping,
          last_sync_at: new Date().toISOString()
        });
      } else {
        await api.post('/product_mapping', {
          shop_id: shop.id,
          ...mapping,
          last_sync_at: new Date().toISOString()
        });
      }
    }
  } catch (error) {
    console.error('Error updating product mapping:', error);
  }
}

// Obtener mapeo de producto
async function getProductMapping(shopDomain, shopifyProductId, shopifyVariantId) {
  try {
    const shop = await getShop(shopDomain);
    
    if (shop) {
      const response = await api.get(
        `/product_mapping?shop_id=${shop.id}&shopify_product_id=${shopifyProductId}`
      );
      return response.data[0] || null;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting product mapping:', error);
    return null;
  }
}

module.exports = {
  getShop,
  updateShop,
  createSyncLog,
  updateProductMapping,
  getProductMapping
};