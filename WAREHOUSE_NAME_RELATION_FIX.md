# Warehouse Name Relation Fix

## Masalah
Pada Product Movement section, warehouse name masih menampilkan ID warehouse tanpa nama yang informatif, sama seperti masalah product name dan reference name sebelumnya.

## Penyebab
- Warehouse ID hanya menampilkan ID mentah tanpa relasi ke data warehouse yang sebenarnya
- Tidak ada mapping dari warehouseId ke nama warehouse
- User tidak bisa dengan mudah mengidentifikasi warehouse yang direferensikan

## Solusi yang Diterapkan

### 1. Menambahkan Warehouse Service Import
```typescript
import { getWarehouses } from "@/services/warehouseService";
```

### 2. Menambahkan Warehouse State
```typescript
const [warehouses, setWarehouses] = useState<any[]>([]);
```

### 3. Menambahkan Warehouse Data Loading
```typescript
// Dalam loadData function
const dataPromises = [
  // ... existing promises ...
  getWarehouses().catch(err => {
    console.warn('Error loading warehouses:', err);
    return [];
  }),
  // ... other promises ...
];

const [sales, purchase, inventory, movement, products, warehouses, financial] = await Promise.all(dataPromises);

// Validate warehouse data
const validWarehouses = Array.isArray(warehouses) ? warehouses : [];
setWarehouses(validWarehouses);
```

### 4. Helper Function untuk Warehouse Name
```typescript
const getWarehouseNameById = (warehouseId: string, warehousesData?: any[]) => {
  const warehousesToUse = warehousesData || warehouses;
  if (!warehousesToUse || !Array.isArray(warehousesToUse)) {
    console.log('ReportsModule: No warehouses data available for lookup');
    return null;
  }

  if (!warehouseId) {
    console.log('ReportsModule: No warehouse ID provided for lookup');
    return null;
  }

  console.log('ReportsModule: Looking for warehouse with ID:', warehouseId);
  console.log('ReportsModule: Available warehouse IDs:', warehousesToUse.map(w => w.id || w._id).slice(0, 5));

  const warehouse = warehousesToUse.find((w: any) => {
    const wId = w.id || w._id;
    return wId === warehouseId;
  });

  if (warehouse) {
    console.log('ReportsModule: Found warehouse:', warehouse.name);
    return warehouse.name;
  } else {
    console.log('ReportsModule: Warehouse not found for ID:', warehouseId);
    return null;
  }
};
```

### 5. Updated getReferenceName Function
```typescript
case 'ADJUSTMENT':
  // For adjustment, referenceId is inventoryId - try to find inventory item
  console.log('ReportsModule: Adjustment reference, looking for inventory item');
  const inventoryToUse = inventoryData || inventory;
  const inventoryItem = inventoryToUse.find((inv: any) => inv._id === referenceId || inv.id === referenceId);
  if (inventoryItem) {
    // Get product name for this inventory item
    const productName = getProductNameById(inventoryItem.productId, products);
    const warehouseName = getWarehouseNameById(inventoryItem.warehouseId, warehouses) || inventoryItem.warehouseName || inventoryItem.warehouse?.name || 'Unknown Warehouse';
    console.log('ReportsModule: Found inventory item for adjustment:', { productName, warehouseName });
    return `Stock Adjustment: ${productName || 'Unknown Product'} - ${warehouseName}`;
  } else {
    console.log('ReportsModule: Inventory item not found for adjustment, using ID suffix');
    return `Stock Adjustment: ${referenceId.slice(-8)}`;
  }
```

### 6. Updated Processing Function
```typescript
const processStockMovementsDataWithData = (movementsData: any[], productsData: any[], inventoryData?: any[]) => {
  // ... existing code ...
  
  const processedMovements = movementsData.map((item: any) => {
    const productId = item.productId || item.product_id || item.product?.id || item.product?._id;
    const productName = getProductNameById(productId, productsData);
    const referenceName = getReferenceName(item.referenceType, item.referenceId, inventoryData);
    
    return {
      ...item,
      displayProductName: productName || `Product ${productId || 'Unknown'}`,
      displayReferenceName: referenceName || item.reference || item.referenceNumber || `Ref: ${item.referenceId?.slice(-8) || 'Unknown'}`
    };
  });
  
  // ... rest of function ...
};
```

## Warehouse Name Resolution Flow

### 1. Data Loading
- Load warehouse data dari API
- Validate data format
- Set ke state warehouses

### 2. Warehouse Lookup
- Cari warehouse berdasarkan warehouseId
- Support multiple ID field formats (id, _id)
- Return warehouse name jika ditemukan

### 3. Fallback Strategy
- Primary: `getWarehouseNameById()` result
- Secondary: `inventoryItem.warehouseName`
- Tertiary: `inventoryItem.warehouse?.name`
- Final: `'Unknown Warehouse'`

## Expected Results

### Before (Contoh data asli):
```
Reference: Stock Adjustment: Unknown Product - 6848fda013588c3551055ae3
```

### After (Dengan warehouse name):
```
Reference: Stock Adjustment: Beras Premium - Gudang Utama
```

### Untuk adjustment yang ditemukan:
```
Reference: Stock Adjustment: Gula Pasir - Gudang Pusat
Reference: Stock Adjustment: Minyak Goreng - Gudang Cabang
```

## Benefits

### 1. User Experience
- Warehouse name yang informatif dan mudah dibaca
- Identifikasi lokasi warehouse yang cepat
- Konsistensi dengan product name dan reference name display

### 2. Data Integrity
- Proper mapping antara warehouse ID dan nama warehouse
- Fallback strategy yang robust
- Error handling yang comprehensive

### 3. Debugging
- Console logging untuk troubleshooting
- Clear error messages
- Data validation

## Testing

### 1. Test Cases
- Warehouse dengan data yang ditemukan
- Warehouse dengan data yang tidak ditemukan
- Warehouse dengan ID yang kosong/null
- Multiple warehouse ID formats

### 2. Expected Behavior
- Menampilkan nama warehouse jika ditemukan
- Menampilkan fallback jika tidak ditemukan
- Console logging untuk debugging
- Proper error handling

## Notes
- Warehouse lookup menggunakan data yang sudah di-load
- Jika warehouse tidak ditemukan, akan menampilkan fallback
- Fallback strategy memastikan selalu ada display value
- Console logging membantu debugging dan monitoring
- Integration dengan existing product name dan reference name resolution 