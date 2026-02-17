const express = require('express');
const axios = require('axios');
const router = express.Router();
const { getShop, getProductMapping } = require('../../shared/insforge');

// Generar boleta/factura en Bsale
router.post('/generate', async (req, res) => {
  try {
    const { shop, orderId, documentType } = req.body; // documentType: 'invoice' o 'receipt'
    const shopData = await getShop(shop);
    
    if (!shopData?.shopify_token || !shopData?.bsale_token) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    // Obtener orden de Shopify
    const orderResponse = await axios.get(`https://${shop}/admin/api/2024-01/orders/${orderId}.json`, {
      headers: {
        'X-Shopify-Access-Token': shopData.shopify_token
      }
    });

    const order = orderResponse.data.order;

    // Preparar detalles para Bsale
    const details = await prepareOrderDetails(order, shopData.bsale_token, shop);

    // Crear documento en Bsale
    const bsaleDocument = await createBsaleDocument(order, details, documentType, shopData.bsale_token);

    // Actualizar orden en Shopify con el documento generado
    await updateOrderWithDocument(order, bsaleDocument, shopData.shopify_token, shop);

    res.json({
      success: true,
      document: bsaleDocument,
      url: bsaleDocument.pdf_url // URL del PDF generado
    });
  } catch (error) {
    console.error('Error generating document:', error);
    res.status(500).json({ error: 'Failed to generate document' });
  }
});

async function prepareOrderDetails(order, bsaleToken, shop) {
  const details = [];
  
  for (const lineItem of order.line_items) {
    // Buscar mapping del producto
    const mapping = await getProductMapping(shop, lineItem.product_id?.toString(), lineItem.variant_id?.toString());
    
    details.push({
      productId: mapping?.bsale_product_id,
      quantity: lineItem.quantity,
      price: lineItem.price
    });
  }
  
  return details;
}

async function createBsaleDocument(order, details, documentType, bsaleToken) {
  const documentData = {
    documentTypeId: documentType === 'invoice' ? 1 : 2, // 1: Factura, 2: Boleta (ajustar según configuración de Bsale)
    client: {
      name: order.customer?.first_name + ' ' + order.customer?.last_name,
      email: order.customer?.email,
      phone: order.customer?.phone,
      // ... otros datos del cliente
    },
    details: details,
    total: order.total_price,
    tax: order.total_tax,
    // ... otros campos
  };

  const response = await axios.post(`https://api.bsale.io/v1/documents.json`, documentData, {
    headers: {
      'access_token': bsaleToken
    }
  });

  return response.data;
}

async function updateOrderWithDocument(order, bsaleDocument, shopifyToken, shop) {
  // Agregar metafield a la orden con la URL del documento
  await axios.post(`https://${shop}/admin/api/2024-01/orders/${order.id}/metafields.json`, {
    metafield: {
      namespace: 'bsale',
      key: 'document',
      value: JSON.stringify({
        id: bsaleDocument.id,
        number: bsaleDocument.number,
        url: bsaleDocument.pdf_url,
        type: bsaleDocument.document_type
      }),
      type: 'json'
    }
  }, {
    headers: {
      'X-Shopify-Access-Token': shopifyToken
    }
  });
}

module.exports = router;