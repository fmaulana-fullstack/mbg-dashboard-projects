# AR/AP Entity Name Fix

## Masalah yang Diatasi

### **Entity Menampilkan ID di Modul AR dan AP**
- **Penyebab**: Modul Accounts Receivable (AR) dan Accounts Payable (AP) menampilkan `entityId` alih-alih nama entity
- **Solusi**: Menambahkan entity name resolution untuk menampilkan nama entity yang informatif

## Solusi yang Diterapkan

### 1. **Enhanced Data Loading**
```typescript
// Load entity data for name resolution
const [arData, suppliersData, koperasisData, dapursData, sekolahsData] = await Promise.all([
  getARData(),
  getSuppliers().catch(() => []),
  getKoperasis().catch(() => []),
  getDapurs().catch(() => []),
  getSekolahs().catch(() => [])
]);

// Set entity data
setSuppliers(suppliersData);
setKoperasis(koperasisData);
setDapurs(dapursData);
setSekolahs(sekolahsData);
```

### 2. **Entity Name Resolution Function**
```typescript
const getEntityName = (entityId: string, entityType?: string) => {
  if (!entityId) return 'Unknown Entity';
  
  // Try to find entity in different arrays based on entityType or by searching all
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
      default:
        break;
    }
  }
  
  // Fallback: search in all entity arrays
  const supplier = suppliers.find(s => s._id === entityId || s.id === entityId);
  if (supplier) return supplier.name;
  
  const koperasi = koperasis.find(k => k._id === entityId || k.id === entityId);
  if (koperasi) return koperasi.name;
  
  const dapur = dapurs.find(d => d._id === entityId || d.id === entityId);
  if (dapur) return dapur.name;
  
  const sekolah = sekolahs.find(s => s._id === entityId || s.id === entityId);
  if (sekolah) return sekolah.name;
  
  // If not found, return truncated ID
  return `Entity ${entityId.slice(-8)}`;
};
```

### 3. **Updated Type Definitions**
```typescript
// AR Item type based on API response
type ARItem = ARAPItem & { 
  type: "AR";
  entityType?: string;
};

// AP Item type based on API response
type APItem = ARAPItem & { 
  type: "AP";
  entityType?: string;
};
```

### 4. **UI Updates**
```typescript
// Before (Error)
<div className="font-medium">{ar.entityId}</div>

// After (Fixed)
<div className="font-medium">{getEntityName(ar.entityId, ar.entityType)}</div>
```

## Technical Details

### **Entity Data Loading Strategy**
- **Parallel Loading**: Menggunakan `Promise.all` untuk load semua entity data secara bersamaan
- **Error Handling**: Menggunakan `.catch(() => [])` untuk handle error pada setiap service
- **Data Validation**: Memastikan data yang diterima adalah array yang valid

### **Entity Name Resolution Logic**
1. **Type-based Lookup**: Mencari berdasarkan `entityType` jika tersedia
2. **Fallback Search**: Mencari di semua entity arrays jika type tidak ditemukan
3. **ID Truncation**: Menampilkan truncated ID jika entity tidak ditemukan
4. **Multiple ID Support**: Support untuk `_id` dan `id` fields

### **Supported Entity Types**
- **supplier**: Supplier entities
- **koperasi**: Koperasi entities  
- **dapur**: Dapur entities
- **sekolah**: Sekolah entities

## Expected Results

### Before (Masalah):
```
Reference | Entity ID | Amount | Status
SO-001    | 507f1f77bcf86cd799439011 | Rp 1,500,000 | Unpaid
PO-002    | 507f1f77bcf86cd799439012 | Rp 2,000,000 | Partial
```

### After (Fixed):
```
Reference | Entity | Amount | Status
SO-001    | PT Supplier Maju | Rp 1,500,000 | Unpaid
PO-002    | Koperasi Sejahtera | Rp 2,000,000 | Partial
```

## Implementation Details

### **AccountsReceivableModule.tsx**
- ✅ Added entity data loading
- ✅ Added `getEntityName` function
- ✅ Updated table display
- ✅ Updated detail dialog
- ✅ Updated delete confirmation dialog

### **AccountsPayableModule.tsx**
- ✅ Added entity data loading
- ✅ Added `getEntityName` function
- ✅ Updated table display
- ✅ Updated detail dialog
- ✅ Updated delete confirmation dialog

## Benefits

### 1. **Improved User Experience**
- User dapat melihat nama entity yang informatif
- Tidak perlu menghafal atau mencari ID entity
- Interface yang lebih user-friendly

### 2. **Better Data Readability**
- Nama entity lebih mudah dibaca dan dipahami
- Konsistensi dengan modul lainnya
- Professional appearance

### 3. **Enhanced Debugging**
- Fallback ke truncated ID jika entity tidak ditemukan
- Clear error handling
- Comprehensive logging

### 4. **Scalable Solution**
- Support untuk semua entity types
- Easy to extend untuk entity types baru
- Robust error handling

## Testing Checklist

### 1. **Entity Name Display**
- [ ] Supplier names display correctly
- [ ] Koperasi names display correctly
- [ ] Dapur names display correctly
- [ ] Sekolah names display correctly

### 2. **Fallback Handling**
- [ ] Unknown entity shows truncated ID
- [ ] Missing entityId shows "Unknown Entity"
- [ ] Invalid entityType handled gracefully

### 3. **Data Loading**
- [ ] Entity data loads successfully
- [ ] Error handling works for failed loads
- [ ] Loading states display correctly

### 4. **UI Updates**
- [ ] Table displays entity names
- [ ] Detail dialog shows entity names
- [ ] Delete confirmation shows entity names

## Notes
- Perbaikan ini memastikan user mendapatkan informasi yang jelas dan akurat
- Entity name resolution menggunakan data yang sudah ada di sistem
- Fallback strategy memastikan UI tetap berfungsi meskipun data tidak lengkap
- Solution scalable untuk entity types yang akan datang
- Performance optimized dengan parallel data loading 