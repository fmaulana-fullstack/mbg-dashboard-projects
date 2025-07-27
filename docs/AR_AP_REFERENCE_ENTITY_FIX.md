# AR/AP Reference & Entity Name Fix

## Masalah yang Diatasi

### **Reference dan Entity Masih Menampilkan ID di Modul AR dan AP**
- **Penyebab**: Modul Accounts Receivable (AR) dan Accounts Payable (AP) menampilkan `referenceId` dan `entityId` alih-alih nama yang informatif
- **Solusi**: Menambahkan reference name resolution dan entity name resolution untuk menampilkan nama yang informatif

## Solusi yang Diterapkan

### 1. **Enhanced Data Loading dengan Reference Data**
```typescript
// Load entity data and reference data for name resolution
const [
  arData, 
  suppliersData, 
  koperasisData, 
  dapursData, 
  sekolahsData,
  purchaseOrdersData,
  salesOrdersData,
  invoicesData
] = await Promise.all([
  getARData(),
  getSuppliers().catch(() => []),
  getKoperasis().catch(() => []),
  getDapurs().catch(() => []),
  getSekolahs().catch(() => []),
  getPurchaseOrders().catch(() => []),
  getSalesOrders().catch(() => []),
  getInvoices().catch(() => [])
]);
```

### 2. **Reference Name Resolution Function**
```typescript
const getReferenceName = (referenceType: string, referenceId: string) => {
  if (!referenceType || !referenceId) return 'Unknown Reference';
  
  try {
    switch (referenceType.toUpperCase()) {
      case 'PO':
        // Look for purchase order
        const po = purchaseOrders.find((p: any) => p._id === referenceId || p.id === referenceId);
        if (po) {
          return `PO: ${po.poNumber || po.number || 'Unknown'}`;
        }
        break;
        
      case 'SO':
        // Look for sales order
        const so = salesOrders.find((s: any) => s._id === referenceId || s.id === referenceId);
        if (so) {
          return `SO: ${so.soNumber || so.number || 'Unknown'}`;
        }
        break;
        
      case 'INVOICE':
        // Look for invoice
        const invoice = invoices.find((i: any) => i._id === referenceId || i.id === referenceId);
        if (invoice) {
          return `Invoice: ${invoice.invoiceNumber || invoice.number || 'Unknown'}`;
        }
        break;
        
      case 'PURCHASEORDER':
        // Look for purchase order (alternative name)
        const po2 = purchaseOrders.find((p: any) => p._id === referenceId || p.id === referenceId);
        if (po2) {
          return `PO: ${po2.poNumber || po2.number || 'Unknown'}`;
        }
        break;
        
      default:
        break;
    }
    
    // If not found, return reference type with truncated ID
    return `${referenceType}: ${referenceId.slice(-8)}`;
  } catch (error) {
    console.log('Error getting reference name:', error);
    return `${referenceType}: ${referenceId.slice(-8)}`;
  }
};
```

### 3. **Enhanced Entity Name Resolution**
```typescript
const getEntityName = (entityId: string, entityType?: string) => {
  if (!entityId) return 'Unknown Entity';
  
  // Try to find entity in different arrays based on entityType
  if (entityType) {
    switch (entityType.toLowerCase()) {
      case 'supplier':
        const supplier = suppliers.find(s => s._id === entityId || s.id === entityId);
        return supplier?.name || `Supplier ${entityId.slice(-8)}`;
      case 'koperasi':
        const koperasi = koperasis.find(k => k._id === entityId || k.id === entityId);
        return koperasi?.name || `Koperasi ${entityId.slice(-8)}`;
      case 'dapur':
        const dapur = dapurs.find(d => d._id === entityId || d.id === entityId);
        return dapur?.name || `Dapur ${entityId.slice(-8)}`;
      case 'sekolah':
        const sekolah = sekolahs.find(s => s._id === entityId || s.id === entityId);
        return sekolah?.name || `Sekolah ${entityId.slice(-8)}`;
    }
  }
  
  // Fallback: search in all entity arrays
  // ... comprehensive search logic ...
  
  return `Entity ${entityId.slice(-8)}`;
};
```

### 4. **UI Updates**
```typescript
// Before (Error)
<div className="font-medium">
  {ar.referenceType}
</div>
<div className="text-xs text-gray-500">
  {ar.referenceId}
</div>
<div className="font-medium">{ar.entityId}</div>

// After (Fixed)
<div className="font-medium">
  {getReferenceName(ar.referenceType, ar.referenceId)}
</div>
<div className="text-xs text-gray-500">
  {ar.referenceId}
</div>
<div className="font-medium">{getEntityName(ar.entityId, ar.entityType)}</div>
```

## Technical Details

### **Reference Types Supported**
- **PO**: Purchase Order - displays `PO: PO-2024-001`
- **SO**: Sales Order - displays `SO: SO-2024-001`
- **INVOICE**: Invoice - displays `Invoice: INV-2024-001`
- **PURCHASEORDER**: Alternative PO name - displays `PO: PO-2024-001`

### **Entity Types Supported**
- **supplier**: Supplier entities - displays supplier name
- **koperasi**: Koperasi entities - displays koperasi name
- **dapur**: Dapur entities - displays dapur name
- **sekolah**: Sekolah entities - displays sekolah name

### **Data Loading Strategy**
- **Parallel Loading**: Menggunakan `Promise.all` untuk load semua data secara bersamaan
- **Error Handling**: Menggunakan `.catch(() => [])` untuk handle error pada setiap service
- **Data Validation**: Memastikan data yang diterima adalah array yang valid

## Expected Results

### Before (Masalah):
```
Reference | Entity | Amount | Status
PO        | Dapur 8a91fc62 | Rp 10,983,525 | Unpaid
68767c322905d999c56d560d

PurchaseOrder | Supplier 1 | Rp 650,000 | Unpaid
6865f39c1e389e51549e9b59
```

### After (Fixed):
```
Reference | Entity | Amount | Status
PO: PO-2024-001 | Dapur Utama | Rp 10,983,525 | Unpaid

PO: PO-2024-002 | PT Supplier Maju | Rp 650,000 | Unpaid
```

## Implementation Details

### **AccountsReceivableModule.tsx**
- ✅ Added reference data loading (PO, SO, Invoice)
- ✅ Added `getReferenceName` function
- ✅ Enhanced `getEntityName` function
- ✅ Updated table display for reference names
- ✅ Updated detail dialog for reference names
- ✅ Updated delete confirmation dialog

### **AccountsPayableModule.tsx**
- ✅ Added reference data loading (PO, SO, Invoice)
- ✅ Added `getReferenceName` function
- ✅ Enhanced `getEntityName` function
- ✅ Updated table display for reference names
- ✅ Updated detail dialog for reference names
- ✅ Updated delete confirmation dialog

## Benefits

### 1. **Improved User Experience**
- User dapat melihat reference dan entity names yang informatif
- Tidak perlu menghafal atau mencari ID
- Interface yang lebih user-friendly dan professional

### 2. **Better Data Readability**
- Reference names menunjukkan tipe dokumen dan nomor
- Entity names menunjukkan nama organisasi/perusahaan
- Konsistensi dengan modul lainnya

### 3. **Enhanced Debugging**
- Fallback ke truncated ID jika data tidak ditemukan
- Clear error handling dan logging
- Comprehensive search logic

### 4. **Scalable Solution**
- Support untuk semua reference types
- Support untuk semua entity types
- Easy to extend untuk types baru

## Testing Checklist

### 1. **Reference Name Display**
- [ ] PO references display correctly (PO: PO-2024-001)
- [ ] SO references display correctly (SO: SO-2024-001)
- [ ] Invoice references display correctly (Invoice: INV-2024-001)
- [ ] PurchaseOrder references display correctly (PO: PO-2024-001)

### 2. **Entity Name Display**
- [ ] Supplier names display correctly
- [ ] Koperasi names display correctly
- [ ] Dapur names display correctly
- [ ] Sekolah names display correctly

### 3. **Fallback Handling**
- [ ] Unknown reference shows reference type with truncated ID
- [ ] Unknown entity shows entity type with truncated ID
- [ ] Missing data handled gracefully

### 4. **Data Loading**
- [ ] All reference data loads successfully
- [ ] All entity data loads successfully
- [ ] Error handling works for failed loads

### 5. **UI Updates**
- [ ] Table displays reference and entity names
- [ ] Detail dialog shows reference and entity names
- [ ] Delete confirmation shows reference and entity names

## Notes
- Perbaikan ini memastikan user mendapatkan informasi yang jelas dan akurat
- Reference dan entity name resolution menggunakan data yang sudah ada di sistem
- Fallback strategy memastikan UI tetap berfungsi meskipun data tidak lengkap
- Solution scalable untuk reference dan entity types yang akan datang
- Performance optimized dengan parallel data loading
- Comprehensive error handling untuk robust operation 