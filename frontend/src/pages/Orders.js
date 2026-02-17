import React, { useState, useEffect } from 'react';
import {
  Page,
  Card,
  ResourceList,
  ResourceItem,
  TextStyle,
  Button,
  Badge,
  Stack,
  Modal,
  TextContainer,
  ChoiceList
} from '@shopify/polaris';
import axios from 'axios';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalActive, setModalActive] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [documentType, setDocumentType] = useState('receipt');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const shop = urlParams.get('shop');
    
    try {
      const response = await axios.get(`/api/orders/list/${shop}`);
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDocument = (order) => {
    setSelectedOrder(order);
    setModalActive(true);
  };

  const handleConfirmGenerate = async () => {
    setGenerating(true);
    const urlParams = new URLSearchParams(window.location.search);
    const shop = urlParams.get('shop');
    
    try {
      const response = await axios.post('/api/orders/generate', {
        shop,
        orderId: selectedOrder.id,
        documentType
      });
      
      if (response.data.url) {
        window.open(response.data.url, '_blank');
      }
      
      setModalActive(false);
    } catch (error) {
      console.error('Error generating document:', error);
    } finally {
      setGenerating(false);
      setSelectedOrder(null);
    }
  };

  return (
    <Page title="Órdenes">
      <Card>
        <ResourceList
          resourceName={{ singular: 'orden', plural: 'órdenes' }}
          items={orders}
          loading={loading}
          renderItem={(item) => {
            const { id, name, customer, total_price, financial_status, bsaleDocument } = item;
            
            return (
              <ResourceItem
                id={id}
                accessibilityLabel={`Ver detalles de orden ${name}`}
                name={name}
              >
                <Stack>
                  <Stack.Item fill>
                    <h3>
                      <TextStyle variation="strong">{name}</TextStyle>
                    </h3>
                    <p>Cliente: {customer?.first_name} {customer?.last_name}</p>
                    <p>Total: ${total_price}</p>
                  </Stack.Item>
                  <Stack.Item>
                    <Badge status={
                      financial_status === 'paid' ? 'success' :
                      financial_status === 'pending' ? 'warning' :
                      'critical'
                    }>
                      {financial_status}
                    </Badge>
                  </Stack.Item>
                  <Stack.Item>
                    {bsaleDocument ? (
                      <Button plain onClick={() => window.open(bsaleDocument.url, '_blank')}>
                        Ver Documento
                      </Button>
                    ) : (
                      <Button onClick={() => handleGenerateDocument(item)}>
                        Generar Documento
                      </Button>
                    )}
                  </Stack.Item>
                </Stack>
              </ResourceItem>
            );
          }}
        />
      </Card>

      <Modal
        open={modalActive}
        onClose={() => setModalActive(false)}
        title="Generar Documento Tributario"
        primaryAction={{
          content: 'Generar',
          onAction: handleConfirmGenerate,
          loading: generating
        }}
        secondaryActions={[
          {
            content: 'Cancelar',
            onAction: () => setModalActive(false)
          }
        ]}
      >
        <Modal.Section>
          <Stack vertical>
            <TextContainer>
              <p>
                Selecciona el tipo de documento a generar para la orden{' '}
                <strong>{selectedOrder?.name}</strong>
              </p>
            </TextContainer>

            <ChoiceList
              title="Tipo de documento"
              choices={[
                { label: 'Boleta', value: 'receipt' },
                { label: 'Factura', value: 'invoice' }
              ]}
              selected={[documentType]}
              onChange={(value) => setDocumentType(value[0])}
            />
          </Stack>
        </Modal.Section>
      </Modal>
    </Page>
  );
}

export default Orders;