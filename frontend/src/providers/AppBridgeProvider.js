import { Provider } from '@shopify/app-bridge-react';
import { useLocation } from 'react-router-dom';

export function AppBridgeProvider({ children }) {
  const location = useLocation();
  const urlParams = new URLSearchParams(location.search);
  const host = urlParams.get('host');
  const shop = urlParams.get('shop');

  const config = {
    apiKey: process.env.REACT_APP_SHOPIFY_API_KEY || 'your_shopify_api_key',
    host: host || btoa(`${shop}/admin`),
    forceRedirect: false
  };

  return <Provider config={config}>{children}</Provider>;
}
