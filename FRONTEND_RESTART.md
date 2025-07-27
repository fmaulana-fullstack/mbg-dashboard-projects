# FRONTEND RESTART REQUIRED

## Masalah
Frontend mengakses port 8080 tapi backend berjalan di port 5000, menyebabkan error 404.

## Solusi yang Sudah Diterapkan

### 1. **Vite Proxy Configuration** ✅
File: `vite.config.ts`
```typescript
server: {
  host: "::",
  port: 8080,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
      secure: false,
    },
  },
},
```

### 2. **API URL Fix** ✅
File: `PurchaseModule.tsx`
```typescript
// Menggunakan URL lengkap ke backend
const response = await fetch(`/api/purchaseOrders/${po._id}/receive-by-koperasi`, {
  // ...
});
```

## Langkah Restart Frontend

### **Terminal 1 (Backend)**
```bash
cd mbg-food-api
npm start
# Backend berjalan di http://localhost:5000
```

### **Terminal 2 (Frontend)**
```bash
cd mbg-food
npm run dev
# Frontend berjalan di http://localhost:8080
# Proxy akan mengarahkan /api/* ke http://localhost:5000
```

## Test Setelah Restart

### **TEST CASE 5: KOPERASI OPERASIONAL**
1. Login sebagai Operasional Koperasi
2. Buka tab "PO dari Dapur"
3. Cari PO dengan status `sent_to_koperasi`
4. Klik "Receive PO"

**Expected:**
- ✅ Tidak ada error 404
- ✅ PO berhasil di-receive
- ✅ Toast "PO berhasil diterima oleh koperasi"

### **TEST CASE 6: KOPERASI AKUNTING**
1. Login sebagai Akunting Koperasi
2. Buka tab "Purchase Orders"
3. Lihat PO koperasi dengan status `received_by_koperasi`
4. Klik "Generate Invoice"

**Expected:**
- ✅ PO koperasi muncul di daftar
- ✅ Tombol "Generate Invoice" tersedia

## Debugging

### **Browser Console**
```javascript
// Cek apakah proxy bekerja
fetch('/api/purchaseOrders')
  .then(res => console.log('Status:', res.status))
  .catch(err => console.error('Error:', err));
```

### **Network Tab**
- Request ke: `http://localhost:8080/api/purchaseOrders/...`
- Proxy akan mengarahkan ke: `http://localhost:5000/api/purchaseOrders/...`

## Kesimpulan

✅ **Proxy Configuration**: Frontend port 8080 → Backend port 5000  
✅ **API URL Fix**: Menggunakan URL lengkap untuk fetch  
✅ **Restart Required**: Frontend perlu restart agar proxy aktif 