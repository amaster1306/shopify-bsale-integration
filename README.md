# Shopify + Bsale Integration

Aplicación para integrar Shopify con Bsale, permitiendo sincronización de productos y generación automática de documentos tributarios.

## Características

- Sincronización de productos entre Shopify y Bsale
- Actualización automática de inventario
- Generación de boletas y facturas desde órdenes de Shopify
- Dashboard con estado de sincronización
- Webhooks para actualizaciones en tiempo real

## Requisitos

- Node.js 18+
- Cuenta de Shopify Partner
- Cuenta de Bsale con acceso a API
- Cuenta de InsForge para base de datos

## Configuración

### 1. Variables de entorno

Copia `.env` y configura:

```bash
SHOPIFY_API_KEY=tu_api_key
SHOPIFY_API_SECRET=tu_api_secret
HOST=https://tu-app.vercel.app
FRONTEND_URL=https://tu-app.vercel.app
SCOPES=read_products,write_products,read_orders,write_orders,read_inventory,write_inventory

INSFORGE_API_URL=tu_url_insforge
INSFORGE_API_KEY=tu_api_key_insforge
```

### 2. Base de datos InsForge

Crea las siguientes tablas en InsForge:

**shops**
- id (uuid, primary key)
- shop_domain (text, unique)
- shopify_token (text)
- bsale_token (text)
- bsale_token_expires_at (timestamp)
- last_sync_at (timestamp)
- created_at (timestamp)

**sync_logs**
- id (uuid, primary key)
- shop_id (uuid, foreign key)
- sync_type (text)
- status (text)
- details (jsonb)
- created_at (timestamp)

**product_mapping**
- id (uuid, primary key)
- shop_id (uuid, foreign key)
- shopify_product_id (text)
- shopify_variant_id (text)
- bsale_product_id (text)
- bsale_variant_id (text)
- sync_status (text)
- last_sync_at (timestamp)
- created_at (timestamp)

### 3. Instalación

```bash
# Instalar dependencias del backend
npm install

# Instalar dependencias del frontend
cd frontend
npm install
```

### 4. Desarrollo

```bash
# Iniciar en modo desarrollo
npm run dev
```

### 5. Despliegue en Vercel

```bash
vercel --prod
```

Configura las variables de entorno en Vercel:
- SHOPIFY_API_KEY
- SHOPIFY_API_SECRET
- HOST
- FRONTEND_URL
- INSFORGE_API_URL
- INSFORGE_API_KEY

## Uso

1. Instala la app en tu tienda Shopify
2. Conecta tu cuenta de Bsale desde el dashboard
3. Sincroniza productos desde la página de Productos
4. Genera documentos tributarios desde la página de Órdenes

## Estructura del proyecto

```
├── api/                    # Backend API
│   ├── auth/              # Autenticación Shopify y Bsale
│   ├── products/          # Sincronización de productos
│   ├── orders/            # Generación de documentos
│   ├── webhooks/          # Webhooks de Shopify
│   └── sync/              # Estado de sincronización
├── frontend/              # Frontend React
│   └── src/
│       ├── pages/         # Páginas de la app
│       └── providers/     # Providers de App Bridge
├── shared/                # Código compartido
│   └── insforge.js        # Cliente de InsForge
└── vercel.json            # Configuración de Vercel
```

## Soporte

Para problemas o preguntas, contacta al equipo de desarrollo.
