# Guía de Configuración

## 1. Configurar InsForge

### Crear las tablas en la base de datos

1. Ve a tu panel de InsForge
2. Abre el SQL Editor
3. Copia y ejecuta el contenido de `scripts/setup-database.sql`
4. Verifica que las tablas se crearon correctamente

### Obtener credenciales

- URL de API: `https://[tu-proyecto].insforge.app`
- API Key: Obtén tu API key desde el panel de InsForge

## 2. Configurar Shopify

### Crear una app en Shopify Partners

1. Ve a https://partners.shopify.com
2. Crea una nueva app
3. Configura los siguientes permisos (scopes):
   - `read_products`
   - `write_products`
   - `read_orders`
   - `write_orders`
   - `read_inventory`
   - `write_inventory`

### Configurar URLs

- App URL: `https://tu-app.vercel.app`
- Allowed redirection URL(s): `https://tu-app.vercel.app/api/auth/shopify/callback`

### Obtener credenciales

- API Key: Desde el panel de tu app
- API Secret: Desde el panel de tu app

## 3. Configurar Bsale

### Obtener Access Token

1. Inicia sesión en Bsale
2. Ve a Configuración > Integraciones > API
3. Genera un nuevo Access Token
4. Guarda el token de forma segura

## 4. Variables de Entorno

### Desarrollo local

Crea un archivo `.env` en la raíz del proyecto:

```bash
SHOPIFY_API_KEY=tu_shopify_api_key
SHOPIFY_API_SECRET=tu_shopify_api_secret
HOST=http://localhost:3000
FRONTEND_URL=http://localhost:3001
SCOPES=read_products,write_products,read_orders,write_orders,read_inventory,write_inventory

INSFORGE_API_URL=https://tu-proyecto.insforge.app
INSFORGE_API_KEY=tu_insforge_api_key
```

### Frontend

Crea un archivo `frontend/.env`:

```bash
REACT_APP_SHOPIFY_API_KEY=tu_shopify_api_key
REACT_APP_API_URL=http://localhost:3000
```

## 5. Instalación

```bash
# Instalar dependencias del backend
npm install

# Instalar dependencias del frontend
cd frontend
npm install
cd ..
```

## 6. Desarrollo

```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm start
```

La app estará disponible en:
- Backend: http://localhost:3000
- Frontend: http://localhost:3001

## 7. Despliegue en Vercel

### Preparar el proyecto

```bash
# Instalar Vercel CLI
npm install -g vercel

# Login en Vercel
vercel login
```

### Desplegar

```bash
# Despliegue de prueba
vercel

# Despliegue a producción
vercel --prod
```

### Configurar variables de entorno en Vercel

1. Ve a tu proyecto en Vercel Dashboard
2. Settings > Environment Variables
3. Agrega las siguientes variables:

```
SHOPIFY_API_KEY=tu_shopify_api_key
SHOPIFY_API_SECRET=tu_shopify_api_secret
HOST=https://tu-app.vercel.app
FRONTEND_URL=https://tu-app.vercel.app
SCOPES=read_products,write_products,read_orders,write_orders,read_inventory,write_inventory
INSFORGE_API_URL=https://tu-proyecto.insforge.app
INSFORGE_API_KEY=tu_insforge_api_key
```

### Actualizar URLs en Shopify

1. Ve a tu app en Shopify Partners
2. Actualiza las URLs con tu dominio de Vercel:
   - App URL: `https://tu-app.vercel.app`
   - Allowed redirection URL(s): `https://tu-app.vercel.app/api/auth/shopify/callback`

## 8. Configurar Webhooks (Opcional)

Para recibir actualizaciones automáticas de Shopify:

1. Ve a tu app en Shopify Partners
2. Settings > Event subscriptions
3. Agrega los siguientes webhooks:
   - `orders/create` → `https://tu-app.vercel.app/api/webhooks/orders/create`
   - `products/update` → `https://tu-app.vercel.app/api/webhooks/products/update`

## 9. Probar la instalación

1. Ve a una tienda de desarrollo en Shopify
2. Instala tu app desde el panel de Partners
3. Autoriza los permisos
4. Deberías ser redirigido al dashboard de la app
5. Conecta tu cuenta de Bsale desde Settings
6. Prueba sincronizar productos

## Solución de problemas

### Error: "Missing credentials"
- Verifica que las variables de entorno estén configuradas correctamente
- Revisa que las tablas en InsForge se hayan creado

### Error: "HMAC verification failed"
- Verifica que el SHOPIFY_API_SECRET sea correcto
- Asegúrate de que la URL de callback esté configurada correctamente

### Error: "Failed to connect to Bsale"
- Verifica que el Access Token de Bsale sea válido
- Revisa que tengas permisos de API en Bsale

### La app no carga en Shopify
- Verifica que la URL de la app esté configurada correctamente
- Asegúrate de que el frontend esté desplegado y accesible
- Revisa los logs en Vercel para ver errores

## Soporte

Si tienes problemas, revisa:
1. Los logs en Vercel Dashboard
2. La consola del navegador
3. Los logs de la API de Shopify
4. Los logs de InsForge
