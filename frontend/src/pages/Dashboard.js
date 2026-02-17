import React, { useState, useEffect } from 'react';
import {
  Page,
  Card,
  Layout,
  TextContainer,
  Heading,
  Banner,
  Button,
  ResourceList,
  ResourceItem,
  TextStyle,
  Thumbnail,
  Stack,
  Badge
} from '@shopify/polaris';
import { useAppBridge } from '@shopify/app-bridge-react';
import { Redirect } from '@shopify/app-bridge/actions';
import axios from 'axios';

function Dashboard() {
  const app = useAppBridge();
  const [bsaleStatus, setBsaleStatus] = useState(null);
  const [recentSyncs, setRecentSyncs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const shop = urlParams.get('shop');
    
    if (shop) {
      checkBsaleConnection(shop);
      loadRecentSyncs(shop);
    }
  }, []);

  const checkBsaleConnection = async (shop) => {
    try {
      const response = await axios.get(`/api/auth/bsale/status/${shop}`);
      setBsaleStatus(response.data);
    } catch (error) {
      console.error('Error checking Bsale status:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRecentSyncs = async (shop) => {
    try {
      const response = await axios.get(`/api/sync/recent/${shop}`);
      setRecentSyncs(response.data);
    } catch (error) {
      console.error('Error loading syncs:', error);
    }
  };

  const handleConnectBsale = () => {
    const redirect = Redirect.create(app);
    redirect.dispatch(Redirect.Action.APP, '/connect-bsale');
  };

  const handleSyncProducts = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const shop = urlParams.get('shop');
    
    try {
      await axios.post('/api/products/sync-to-bsale', { shop });
      // Mostrar notificación de éxito
    } catch (error) {
      console.error('Error syncing products:', error);
    }
  };

  return (
    <Page
      title="Dashboard"
      primaryAction={{
        content: 'Sync Now',
        onAction: handleSyncProducts,
        disabled: !bsaleStatus?.connected
      }}
    >
      <Layout>
        <Layout.Section>
          <Card sectioned>
            <Stack vertical>
              <Heading>Bienvenido a Shopify + Bsale Integration</Heading>
              <TextContainer>
                <p>
                  Esta aplicación te permite sincronizar tu tienda Shopify con Bsale
                  para gestionar inventario y generar documentos tributarios automáticamente.
                </p>
              </TextContainer>
            </Stack>
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <Card.Section>
              <Stack>
                <Stack.Item fill>
                  <Heading>Estado de Bsale</Heading>
                </Stack.Item>
                <Stack.Item>
                  {!bsaleStatus?.connected ? (
                    <Button primary onClick={handleConnectBsale}>
                      Conectar Bsale
                    </Button>
                  ) : (
                    <Badge status="success">Conectado</Badge>
                  )}
                </Stack.Item>
              </Stack>
            </Card.Section>
            
            {bsaleStatus?.connected && (
              <Card.Section>
                <TextContainer>
                  <p>
                    Token expira: {new Date(bsaleStatus.expires_at).toLocaleDateString()}
                  </p>
                </TextContainer>
              </Card.Section>
            )}
          </Card>
        </Layout.Section>

        <Layout.Section>
          <Card>
            <Card.Section>
              <Heading>Últimas Sincronizaciones</Heading>
            </Card.Section>
            
            <ResourceList
              resourceName={{ singular: 'sincronización', plural: 'sincronizaciones' }}
              items={recentSyncs}
              renderItem={(item) => (
                <ResourceItem id={item.id}>
                  <Stack>
                    <Stack.Item fill>
                      <TextStyle variation="strong">{item.type}</TextStyle>
                      <p>{new Date(item.created_at).toLocaleString()}</p>
                    </Stack.Item>
                    <Stack.Item>
                      <Badge status={item.status === 'success' ? 'success' : 'critical'}>
                        {item.status}
                      </Badge>
                    </Stack.Item>
                  </Stack>
                </ResourceItem>
              )}
            />
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

export default Dashboard;