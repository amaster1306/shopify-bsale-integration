const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const router = express.Router();
const { getShop, updateShop } = require('../../shared/insforge');

// Obtener URL de instalación
router.post('/install', async (req, res) => {
  try {
    const { shop } = req.body;
    
    if (!shop) {
      return res.status(400).json({ error: 'Shop parameter is required' });
    }

    const apiKey = process.env.SHOPIFY_API_KEY;
    const scopes = process.env.SCOPES || 'read_products,write_products,read_orders,write_orders,read_inventory,write_inventory';
    const redirectUri = `${process.env.HOST}/api/auth/shopify/callback`;
    
    const installUrl = `https://${shop}/admin/oauth/authorize?client_id=${apiKey}&scope=${scopes}&redirect_uri=${redirectUri}`;
    
    res.json({ installUrl });
  } catch (error) {
    console.error('Error generating install URL:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Callback de instalación
router.get('/callback', async (req, res) => {
  try {
    const { shop, code, hmac, timestamp, state } = req.query;
    
    // Verificar HMAC
    const map = { ...req.query };
    delete map['hmac'];
    const message = Object.keys(map).map(key => `${key}=${map[key]}`).join('&');
    const generatedHmac = crypto
      .createHmac('sha256', process.env.SHOPIFY_API_SECRET)
      .update(message)
      .digest('hex');
    
    if (generatedHmac !== hmac) {
      return res.status(400).send('HMAC verification failed');
    }

    // Obtener token de acceso
    const tokenResponse = await axios.post(`https://${shop}/admin/oauth/access_token`, {
      client_id: process.env.SHOPIFY_API_KEY,
      client_secret: process.env.SHOPIFY_API_SECRET,
      code
    });

    const accessToken = tokenResponse.data.access_token;

    // Guardar en InsForge
    await updateShop(shop, {
      shopify_token: accessToken,
      shop_domain: shop
    });

    // Redirigir al frontend
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?shop=${shop}`);
  } catch (error) {
    console.error('Error in Shopify callback:', error);
    res.status(500).send('Error during installation');
  }
});

module.exports = router;