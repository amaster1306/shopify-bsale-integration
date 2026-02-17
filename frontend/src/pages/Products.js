import React, { useState, useEffect } from 'react';
import {
  Page,
  Card,
  ResourceList,
  ResourceItem,
  TextStyle,
  Thumbnail,
  Button,
  Badge,
  Stack,
  Filters,
  ChoiceList
} from '@shopify/polaris';
import axios from 'axios';

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [filters, setFilters] = useState({
    syncStatus: []
  });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, filters]);

  const loadProducts = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const shop = urlParams.get('shop');
    
    try {
      const response = await axios.get(`/api/products/list/${shop}`);
      setProducts(response.data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];
    
    if (filters.syncStatus.length > 0) {
      filtered = filtered.filter(p => filters.syncStatus.includes(p.syncStatus));
    }
    
    setFilteredProducts(filtered);
  };

  const handleSyncSelected = async () => {
    setSyncing(true);
    const urlParams = new URLSearchParams(window.location.search);
    const shop = urlParams.get('shop');
    
    try {
      await axios.post('/api/products/sync-selected', {
        shop,
        productIds: selectedItems
      });
      
      // Recargar productos
      await loadProducts();
      setSelectedItems([]);
    } catch (error) {
      console.error('Error syncing selected products:', error);
    } finally {
      setSyncing(false);
    }
  };

  const handleUpdateStock = async (product) => {
    const urlParams = new URLSearchParams(window.location.search);
    const shop = urlParams.get('shop');
    
    try {
      await axios.post('/api/products/update-stock', {
        shop,
        productId: product.id,
        variantId: product.variants[0]?.id,
        quantity: product.variants[0]?.inventory_quantity
      });
      
      await loadProducts();
    } catch (error) {
      console.error('Error updating stock:', error);
    }
  };

  const filterControl = (
    <Filters
      filters={[
        {
          key: 'syncStatus',
          label: 'Estado de sincronización',
          filter: (
            <ChoiceList
              title="Estado"
              choices={[
                { label: 'Sincronizado', value: 'synced' },
                { label: 'No sincronizado', value: 'not_synced' },
                { label: 'Error', value: 'error' }
              ]}
              selected={filters.syncStatus}
              onChange={(value) => setFilters({ ...filters, syncStatus: value })}
            />
          )
        }
      ]}
      onQueryChange={() => {}}
      onQueryClear={() => {}}
    />
  );

  return (
    <Page
      title="Productos"
      primaryAction={{
        content: 'Sincronizar seleccionados',
        onAction: handleSyncSelected,
        disabled: selectedItems.length === 0 || syncing,
        loading: syncing
      }}
    >
      <Card>
        <ResourceList
          resourceName={{ singular: 'producto', plural: 'productos' }}
          items={filteredProducts}
          loading={loading}
          filterControl={filterControl}
          selectedItems={selectedItems}
          onSelectionChange={setSelectedItems}
          selectable
          renderItem={(item) => {
            const { id, title, images, variants, syncStatus } = item;
            
            return (
              <ResourceItem
                id={id}
                accessibilityLabel={`Ver detalles de ${title}`}
                name={title}
              >
                <Stack>
                  <Thumbnail
                    source={images[0]?.src || 'https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-image_medium.png'}
                    alt={title}
                    size="small"
                  />
                  <Stack.Item fill>
                    <h3>
                      <TextStyle variation="strong">{title}</TextStyle>
                    </h3>
                    <p>Variantes: {variants.length}</p>
                    <p>Stock total: {variants.reduce((acc, v) => acc + (v.inventory_quantity || 0), 0)}</p>
                  </Stack.Item>
                  <Stack.Item>
                    <Badge status={
                      syncStatus === 'synced' ? 'success' :
                      syncStatus === 'error' ? 'critical' :
                      'warning'
                    }>
                      {syncStatus === 'synced' ? 'Sincronizado' :
                       syncStatus === 'error' ? 'Error' :
                       'Pendiente'}
                    </Badge>
                  </Stack.Item>
                  <Stack.Item>
                    <Button onClick={() => handleUpdateStock(item)}>
                      Actualizar Stock
                    </Button>
                  </Stack.Item>
                </Stack>
              </ResourceItem>
            );
          }}
        />
      </Card>
    </Page>
  );
}

export default Products;