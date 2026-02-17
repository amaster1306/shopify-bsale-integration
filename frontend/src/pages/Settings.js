import { useState, useEffect } from 'react';
import {
  Page,
  Card,
  Layout,
  FormLayout,
  TextField,
  Button,
  Banner,
  Stack,
  Badge
} from '@shopify/polaris';
import axios from 'axios';

function Settings() {
  const [bsaleToken, setBsaleToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [connectionStatus, setConnectionStatus] = useState(null);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const shop = urlParams.get('shop');
    
    try {
      const response = await axios.get(`/api/auth/bsale/status/${shop}`);
      setConnectionStatus(response.data);
    } catch (error) {
      console.error('Error checking connection:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    setSuccess(false);
    
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const shop = urlParams.get('shop');
      
      await axios.post('/api/auth/bsale/connect', {
        shop,
        accessToken: bsaleToken
      });
      
      setSuccess(true);
      checkConnection();
    } catch (error) {
      setError(error.response?.data?.error || 'Error al guardar configuración');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page title="Configuración">
      <Layout>
        <Layout.Section>
          {error && (
            <Banner status="critical" onDismiss={() => setError('')}>
              <p>{error}</p>
            </Banner>
          )}

          {success && (
            <Banner status="success" onDismiss={() => setSuccess(false)}>
              <p>Configuración guardada exitosamente</p>
            </Banner>
          )}
        </Layout.Section>

        <Layout.Section>
          <Card sectioned>
            <Stack vertical>
              <Stack>
                <Stack.Item fill>
                  <h2>Conexión Bsale</h2>
                </Stack.Item>
                <Stack.Item>
                  {connectionStatus?.connected ? (
                    <Badge status="success">Conectado</Badge>
                  ) : (
                    <Badge status="warning">No conectado</Badge>
                  )}
                </Stack.Item>
              </Stack>

              <FormLayout>
                <TextField
                  label="Bsale Access Token"
                  value={bsaleToken}
                  onChange={setBsaleToken}
                  type="password"
                  helpText="Token de acceso de Bsale API"
                />

                <Button
                  primary
                  onClick={handleSave}
                  loading={loading}
                  disabled={!bsaleToken}
                >
                  Guardar
                </Button>
              </FormLayout>
            </Stack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

export default Settings;
