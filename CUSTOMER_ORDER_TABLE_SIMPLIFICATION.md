# Customer Order Table Simplification

## 🎯 Objective

Menyederhanakan tabel customer order untuk menampilkan hanya field-field yang relevan untuk school meal orders:
- Nama sekolah
- Jumlah porsi
- Nilai porsi (8.000 / 10.000)
- Total (jumlah x nilai)

## ✅ Changes Made

### 1. **Table Header Simplification**

#### **Before (Complex)**
```tsx
<tr className="bg-gray-50">
  <th>Order Number</th>
  <th>Nama Sekolah</th>
  <th>Order Date</th>
  <th>Delivery Date</th>
  <th>Total Amount</th>
  <th>Status</th>
  <th>Created</th>
  <th>Actions</th>
</tr>
```

#### **After (Simplified)**
```tsx
<tr className="bg-gray-50">
  <th>Nama Sekolah</th>
  <th>Jumlah Porsi</th>
  <th>Nilai Porsi</th>
  <th>Total</th>
  <th>Actions</th>
</tr>
```

### 2. **Table Body Data Calculation**

#### **Data Aggregation Logic**
```tsx
{filteredCustomerOrders.map((order) => {
  // Calculate totals from items
  const totalJumlahPorsi = order.items?.reduce((sum, item) => sum + (item.jumlahPorsi || 0), 0) || 0;
  const totalNilaiPorsi = order.items?.reduce((sum, item) => sum + (item.nilaiPorsi || 0), 0) || 0;
  const totalAmount = order.items?.reduce((sum, item) => sum + (item.total || 0), 0) || 0;
  
  return (
    <tr key={order._id}>
      <td>{order.sekolahName}</td>
      <td>{totalJumlahPorsi.toLocaleString()} porsi</td>
      <td>Rp {totalNilaiPorsi.toLocaleString()}</td>
      <td>Rp {totalAmount.toLocaleString()}</td>
      <td>{/* Actions */}</td>
    </tr>
  );
})}
```

### 3. **Summary Statistics Update**

#### **Before**
```tsx
<div className="text-sm">
  <span>Total Amount: </span>
  <span>Rp {totalAmount.toLocaleString()}</span>
</div>
<div className="text-sm">
  <span>Completed: </span>
  <span>{completedCount}</span>
</div>
```

#### **After**
```tsx
<div className="text-sm">
  <span>Total Porsi: </span>
  <span>{totalPorsi.toLocaleString()} porsi</span>
</div>
<div className="text-sm">
  <span>Total Nilai: </span>
  <span>Rp {totalNilai.toLocaleString()}</span>
</div>
```

### 4. **Search Functionality Update**

#### **Search Filter Change**
```tsx
// Before: Search by order number
order.orderNumber?.toLowerCase().includes(search.toLowerCase())

// After: Search by school name
order.sekolahName?.toLowerCase().includes(search.toLowerCase())
```

#### **Search Placeholder Update**
```tsx
// Before
placeholder="Search Order Number..."

// After
placeholder="Search Nama Sekolah..."
```

### 5. **Actions Simplification**

#### **Removed Actions**
- ❌ Status button (tidak relevan untuk view sederhana)
- ❌ Order number display (tidak ditampilkan di tabel)

#### **Kept Actions**
- ✅ Detail button (untuk melihat informasi lengkap)
- ✅ Print button (untuk cetak order)
- ✅ Edit button (untuk edit order)
- ✅ Delete button (untuk hapus order)

## 🎨 Visual Improvements

### 1. **Color Coding**
- **Nama Sekolah**: Default font weight
- **Jumlah Porsi**: Blue color (`text-blue-600`)
- **Nilai Porsi**: Orange color (`text-orange-600`)
- **Total**: Green color (`text-green-600`)

### 2. **Data Formatting**
- **Jumlah Porsi**: `{number} porsi` format
- **Nilai Porsi**: `Rp {number}` format
- **Total**: `Rp {number}` format
- All numbers use `toLocaleString()` for proper formatting

## 📊 Data Calculation Logic

### 1. **Per-Row Calculations**
```tsx
// Calculate totals from items for each order
const totalJumlahPorsi = order.items?.reduce((sum, item) => sum + (item.jumlahPorsi || 0), 0) || 0;
const totalNilaiPorsi = order.items?.reduce((sum, item) => sum + (item.nilaiPorsi || 0), 0) || 0;
const totalAmount = order.items?.reduce((sum, item) => sum + (item.total || 0), 0) || 0;
```

### 2. **Summary Calculations**
```tsx
// Calculate totals across all orders
const totalPorsi = filteredCustomerOrders.reduce((sum, co) => 
  sum + (co.items?.reduce((itemSum, item) => itemSum + (item.jumlahPorsi || 0), 0) || 0), 0
);

const totalNilai = filteredCustomerOrders.reduce((sum, co) => 
  sum + (co.items?.reduce((itemSum, item) => itemSum + (item.nilaiPorsi || 0), 0) || 0), 0
);
```

## 🔍 Business Logic

### 1. **School Meal Focus**
- Tabel fokus pada data porsi makanan sekolah
- Menampilkan informasi yang relevan untuk kitchen management
- Menghilangkan informasi yang tidak essential

### 2. **Data Aggregation**
- Menghitung total porsi dari semua item dalam order
- Menghitung total nilai porsi dari semua item
- Menghitung total amount dari semua item

### 3. **User Experience**
- Tabel lebih clean dan mudah dibaca
- Informasi penting langsung terlihat
- Search berdasarkan nama sekolah lebih intuitive

## 🧪 Testing Scenarios

### 1. **Data Display Test**
- [ ] Verifikasi nama sekolah ditampilkan dengan benar
- [ ] Verifikasi jumlah porsi dihitung dan ditampilkan dengan benar
- [ ] Verifikasi nilai porsi dihitung dan ditampilkan dengan benar
- [ ] Verifikasi total dihitung dan ditampilkan dengan benar

### 2. **Search Functionality Test**
- [ ] Search berdasarkan nama sekolah berfungsi
- [ ] Search case-insensitive
- [ ] Search dengan partial match

### 3. **Summary Statistics Test**
- [ ] Total porsi dihitung dengan benar
- [ ] Total nilai dihitung dengan benar
- [ ] Statistics update ketika data berubah

### 4. **Actions Test**
- [ ] Detail button membuka dialog detail
- [ ] Print button berfungsi
- [ ] Edit button membuka form edit
- [ ] Delete button berfungsi

## 🚀 Benefits

### 1. **User Experience**
- ✅ Tabel lebih clean dan mudah dibaca
- ✅ Informasi penting langsung terlihat
- ✅ Fokus pada data yang relevan untuk school meal management

### 2. **Performance**
- ✅ Lebih sedikit kolom = lebih cepat render
- ✅ Data aggregation yang efficient
- ✅ Search yang lebih targeted

### 3. **Business Value**
- ✅ Fokus pada school meal portion management
- ✅ Informasi yang relevan untuk kitchen staff
- ✅ Simplified view untuk quick decision making

## 📝 Conclusion

Perubahan ini menyederhanakan tabel customer order untuk fokus pada informasi yang relevan untuk school meal management:

1. **Simplified View**: Hanya menampilkan field yang diperlukan
2. **Data Aggregation**: Menghitung total porsi dan nilai dari items
3. **Better UX**: Tabel lebih clean dan mudah dibaca
4. **Business Focus**: Fokus pada school meal portion management

Tabel sekarang menampilkan informasi yang tepat untuk kitchen staff yang perlu mengelola porsi makanan sekolah dengan efisien. 