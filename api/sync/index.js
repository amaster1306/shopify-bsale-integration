const express = require('express');
const router = express.Router();
const { getShop } = require('../shared/insforge');
const axios = require('axios');

// Obtener sincronizaciones recientes
router.get('/recent/:shop', async (req, res) => {
  try {
    const { shop } = req.params;
    const shopData = await getShop(shop);
    
    if (!shopData) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    // Obtener logs de sincronización desde InsForge
    const response = await axios.get(`${process.env.INSFORGE_API_URL}/sync_logs`, {
      params: {
        shop_id: shopData.id,
        limit: 10,
        order: 'created_at.desc'
      },
      headers: {
        'Authorization': `Bearer ${process.env.INSFORGE_API_KEY}`
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error fetching recent syncs:', error);
    res.status(500).json({ error: 'Failed to fetch syncs' });
  }
});

// Estado general de sincronización
router.get('/status/:shop', async (req, res) => {
  try {
    const { shop } = req.params;
    const shopData = await getShop(shop);
    
    if (!shopData) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    res.json({
      shopify_connected: !!shopData.shopify_token,
      bsale_connected: !!shopData.bsale_token,
      last_sync: shopData.last_sync_at
    });
  } catch (error) {
    console.error('Error fetching sync status:', error);
    res.status(500).json({ error: 'Failed to fetch status' });
  }
});

module.exports = router;
