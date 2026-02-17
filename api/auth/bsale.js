const express = require('express');
const axios = require('axios');
const router = express.Router();
const { getShop, updateShop } = require('../../shared/insforge');

// Conectar con Bsale
router.post('/connect', async (req, res) => {
  try {
    const { shop, apiKey, accessToken } = req.body;
    
    if (!shop || !accessToken) {
      return res.status(400).json({ error: 'Shop and access token are required' });
    }

    // Verificar credenciales de Bsale
    const bsaleResponse = await axios.get('https://api.bsale.io/v1/companies.json', {
      headers: {
        'access_token': accessToken
      }
    });

    if (bsaleResponse.status === 200) {
      // Guardar token en InsForge
      await updateShop(shop, {
        bsale_token: accessToken,
        bsale_token_expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 días
      });

      res.json({ success: true, message: 'Bsale connected successfully' });
    } else {
      res.status(400).json({ error: 'Invalid Bsale credentials' });
    }
  } catch (error) {
    console.error('Error connecting to Bsale:', error);
    res.status(500).json({ error: 'Failed to connect to Bsale' });
  }
});

// Verificar conexión
router.get('/status/:shop', async (req, res) => {
  try {
    const { shop } = req.params;
    const shopData = await getShop(shop);
    
    res.json({
      connected: !!shopData?.bsale_token,
      expires_at: shopData?.bsale_token_expires_at
    });
  } catch (error) {
    console.error('Error checking Bsale status:', error);
    res.status(500).json({ error: 'Failed to check status' });
  }
});

module.exports = router;