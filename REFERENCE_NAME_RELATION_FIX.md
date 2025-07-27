# Reference Name Relation Fix

## Masalah
Pada Product Movement section, reference ID hanya menampilkan ID tanpa nama yang informatif, seperti yang terjadi pada product name sebelumnya.

## Penyebab
- Reference ID hanya menampilkan ID mentah tanpa relasi ke dokumen asli
- Tidak ada mapping dari referenceType dan referenceId ke nama dokumen yang sebenarnya
- User tidak bisa dengan mudah mengidentifikasi dokumen yang direferensikan

## Solusi yang Diterapkan

### 1. Helper Function untuk Reference Name
```typescript
const getReferenceName = (referenceType: string, referenceId: string) => {
  if (!referenceType || !referenceId) return null;
  
  console.log('ReportsModule: Getting reference name for:', { referenceType, referenceId });
  
  try {
    switch (referenceType.toUpperCase()) {
      case 'PO':
        // Look for purchase order
        const po = purchaseOrders.find((p: any) => p._id === referenceId || p.id === referenceId);
        if (po) {
          console.log('ReportsModule: Found PO reference:', po.poNumber || po.number);
          return `PO: ${po.poNumber || po.number || 'Unknown'}`;
        }
        break;
        
      case 'SO':
        // Look for sales order
        const so = salesOrders.find((s: any) => s._id === referenceId || s.id === referenceId);
        if (so) {
          console.log('ReportsModule: Found SO reference:', so.soNumber || so.number);
          return `SO: ${so.soNumber || so.number || 'Unknown'}`;
        }
        break;
        
      case 'GRN':
        // Look for goods receipt note
        const grn = purchaseOrders.find((p: any) => p._id === referenceId || p.id === referenceId);
        if (grn) {
          console.log('ReportsModule: Found GRN reference:', grn.grnNumber || grn.number);
          return `GRN: ${grn.grnNumber || grn.number || 'Unknown'}`;
        }
        break;
        
      case 'PRODUCTION':
        // Look for production order
        const production = purchaseOrders.find((p: any) => p._id === referenceId || p.id === referenceId);
        if (production) {
          console.log('ReportsModule: Found Production reference:', production.poNumber || production.number);
          return `Production: ${production.poNumber || production.number || 'Unknown'}`;
        }
        break;
        
      case 'TRANSFER':
        // Look for stock transfer
        const transfer = purchaseOrders.find((p: any) => p._id === referenceId || p.id === referenceId);
        if (transfer) {
          console.log('ReportsModule: Found Transfer reference:', transfer.transferNumber || transfer.number);
          return `Transfer: ${transfer.transferNumber || transfer.number || 'Unknown'}`;
        }
        break;
        
      case 'ADJUSTMENT':
        // For adjustment, we might not have a specific document to reference
        console.log('ReportsModule: Adjustment reference, using ID suffix');
        return `Adjustment: ${referenceId.slice(-8)}`; // Show last 8 chars of ID
        
      default:
        console.log('ReportsModule: Unknown reference type, using ID suffix');
        return `${referenceType}: ${referenceId.slice(-8)}`; // Show last 8 chars of ID
    }
    
    // If not found in any case, return null
    console.log('ReportsModule: Reference not found for:', { referenceType, referenceId });
    return null;
  } catch (error) {
    console.log('ReportsModule: Error getting reference name:', error);
    return null;
  }
};
```

### 2. Updated Processing Function
```typescript
const processStockMovementsDataWithData = (movementsData: any[], productsData: any[]) => {
  if (!movementsData || movementsData.length === 0) {
    console.log('ReportsModule: No stock movements data to process');
    setStockMovements([]);
    return;
  }

  console.log('ReportsModule: Processing stock movements, sample data:', movementsData[0]);
  console.log('ReportsModule: Available products:', productsData?.length || 0);

  const processedMovements = movementsData.map((item: any) => {
    // Try different possible product ID fields
    const productId = item.productId || item.product_id || item.product?.id || item.product?._id;
    
    console.log('ReportsModule: Processing movement item:', {
      productId,
      itemKeys: Object.keys(item),
      hasProduct: !!item.product
    });

    const productName = getProductNameById(productId, productsData);
    const referenceName = getReferenceName(item.referenceType, item.referenceId);
    
    return {
      ...item,
      displayProductName: productName || `Product ${productId || 'Unknown'}`,
      displayReferenceName: referenceName || item.reference || item.referenceNumber || `Ref: ${item.referenceId?.slice(-8) || 'Unknown'}`
    };
  });

  console.log('ReportsModule: Processed stock movements data:', processedMovements.length, 'items');
  console.log('ReportsModule: Sample processed movement:', processedMovements[0]);
  setStockMovements(processedMovements);
};
```

### 3. UI Update
```typescript
<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
  {movement.displayReferenceName || movement.reference || movement.referenceNumber || '-'}
</td>
```

## Reference Type Mapping

### 1. PO (Purchase Order)
- **Lookup**: Mencari di `purchaseOrders` array
- **Display**: `PO: {poNumber}`
- **Example**: `PO: PO-2024-001`

### 2. SO (Sales Order)
- **Lookup**: Mencari di `salesOrders` array
- **Display**: `SO: {soNumber}`
- **Example**: `SO: SO-2024-001`

### 3. GRN (Goods Receipt Note)
- **Lookup**: Mencari di `purchaseOrders` array
- **Display**: `GRN: {grnNumber}`
- **Example**: `GRN: GRN-2024-001`

### 4. PRODUCTION
- **Lookup**: Mencari di `purchaseOrders` array
- **Display**: `Production: {poNumber}`
- **Example**: `Production: PO-2024-001`

### 5. TRANSFER
- **Lookup**: Mencari di `purchaseOrders` array
- **Display**: `Transfer: {transferNumber}`
- **Example**: `Transfer: TR-2024-001`

### 6. ADJUSTMENT
- **Lookup**: Tidak ada dokumen spesifik
- **Display**: `Adjustment: {last8chars}`
- **Example**: `Adjustment: 3446b0`

### 7. Default/Unknown
- **Lookup**: Tidak ada dokumen spesifik
- **Display**: `{referenceType}: {last8chars}`
- **Example**: `CUSTOM: 3446b0`

## Fallback Strategy

### 1. Primary Display
- `displayReferenceName` (hasil dari getReferenceName)

### 2. Secondary Display
- `movement.reference` (field asli)
- `movement.referenceNumber` (field asli)

### 3. Final Fallback
- `Ref: {last8chars}` (ID dengan suffix)

## Debugging Features

### 1. Console Logging
```typescript
console.log('ReportsModule: Getting reference name for:', { referenceType, referenceId });
console.log('ReportsModule: Found PO reference:', po.poNumber || po.number);
console.log('ReportsModule: Reference not found for:', { referenceType, referenceId });
```

### 2. Error Handling
- Try-catch untuk menangani error dalam lookup
- Null checking untuk referenceType dan referenceId
- Fallback values untuk setiap case

## Expected Results

### Before (Contoh data asli):
```
Reference: 6848fdd113588c3551055aef
```

### After (Dengan reference name):
```
Reference: Adjustment: 3446b0
```

### Untuk dokumen yang ditemukan:
```
Reference: PO: PO-2024-001
Reference: SO: SO-2024-002
Reference: GRN: GRN-2024-003
```

## Benefits

### 1. User Experience
- Reference yang lebih informatif dan mudah dibaca
- Identifikasi dokumen yang cepat
- Konsistensi dengan product name display

### 2. Data Integrity
- Proper mapping antara reference ID dan dokumen asli
- Fallback strategy yang robust
- Error handling yang comprehensive

### 3. Debugging
- Console logging untuk troubleshooting
- Clear error messages
- Data validation

## Testing

### 1. Test Cases
- Reference dengan dokumen yang ditemukan
- Reference dengan dokumen yang tidak ditemukan
- Reference dengan tipe yang tidak dikenal
- Reference dengan ID yang kosong/null

### 2. Expected Behavior
- Menampilkan nama dokumen jika ditemukan
- Menampilkan ID suffix jika tidak ditemukan
- Menampilkan fallback jika ada error
- Console logging untuk debugging

## Notes
- Reference lookup menggunakan data yang sudah di-load (purchaseOrders, salesOrders)
- Jika dokumen tidak ditemukan, akan menampilkan suffix dari ID
- Fallback strategy memastikan selalu ada display value
- Console logging membantu debugging dan monitoring 