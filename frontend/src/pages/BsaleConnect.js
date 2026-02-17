import React, { useState } from 'react';
import {
  Page,
  Card,
  Form,
  FormLayout,
  TextField,
  Button,
  Banner,
  Stack,
  TextContainer,
  Link
} from '@shopify/polaris';
import axios from 'axios';

function BsaleConnect() {
  const [apiKey, setApiKey] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const shop = urlParams.get('shop');
      
      const response = await axios.post('/api/auth/bsale/connect', {
        shop,
        apiKey,
        accessToken
      });
      
      if (response.data.success) {
        setSuccess(true);
        // Redirigir al dashboard después de 2 segundos
        setTimeout(() => {
          window.location.href = `/?shop=${shop}`;
        }, 2000);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Error al conectar con Bsale');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page
      title="Conectar con Bsale"
      breadcrumbs={[{ content: 'Dashboard', url: '/' }]}
    >
      <Card sectioned>
        <Stack vertical>
          <TextContainer>
            <p>
              Para conectar tu tienda con Bsale, necesitas tus credenciales de API.
              Puedes encontrarlas en el panel de administración de Bsale.
            </p>
          </TextContainer>

          {error && (
            <Banner status="critical" onDismiss={() => setError('')}>
              <p>{error}</p>
            </Banner>
          )}

          {success && (
            <Banner status="success">
              <p>¡Conexión exitosa! Redirigiendo al dashboard...</p>
            </Banner>
          )}

          <Form onSubmit={handleSubmit}>
            <FormLayout>
              <TextField
                label="API Key"
                value={apiKey}
                onChange={setApiKey}
                helpText="Tu API Key de Bsale"
                disabled={loading || success}
              />
              
              <TextField
                label="Access Token"
                value={accessToken}
                onChange={setAccessToken}
                type="password"
                helpText="Tu Access Token de Bsale"
                disabled={loading || success}
              />

              <Button
                submit
                primary
                loading={loading}
                disabled={!apiKey || !accessToken || success}
              >
                Conectar
              </Button>
            </FormLayout>
          </Form>

          <TextContainer>
            <p>
              ¿No tienes credenciales?{' '}
              <Link url="#" external>
                Consulta nuestra guía
              </Link>
            </p>
          </TextContainer>
        </Stack>
      </Card>
    </Page>
  );
}

export default BsaleConnect;