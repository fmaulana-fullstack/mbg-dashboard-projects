# Reports & Analytics Filter Feature

## Fitur Baru
Menambahkan fungsi filter date dan entity pada Reports & Analytics module untuk memungkinkan user memfilter data berdasarkan tanggal dan tipe entitas.

## Komponen Filter yang Ditambahkan

### 1. Date Filter
- **Input Type**: Date picker
- **Functionality**: Filter data berdasarkan tanggal tertentu
- **Logic**: Menampilkan data yang sama dengan atau setelah tanggal yang dipilih
- **Field Mapping**: 
  - `createdAt` (primary)
  - `date` (fallback)
  - `orderDate` (fallback)

### 2. Entity Filter
- **Input Type**: Select dropdown
- **Options**:
  - All Entities (default)
  - Koperasi
  - Dapur
  - Supplier
  - Sekolah
- **Functionality**: Filter data berdasarkan tipe entitas
- **Field Mapping**:
  - `entityType` (primary)
  - `entity.type` (fallback)

### 3. Reset Filter
- **Button**: Muncul hanya ketika filter aktif
- **Functionality**: Reset semua filter ke default
- **Visual**: Tombol merah untuk indikasi clear action

## Implementasi Teknis

### 1. State Management
```typescript
// Filter states
const [date, setDate] = useState("");
const [entity, setEntity] = useState("");

// Filtered data states
const [filteredSalesOrders, setFilteredSalesOrders] = useState<any[]>([]);
const [filteredPurchaseOrders, setFilteredPurchaseOrders] = useState<any[]>([]);
const [filteredInventory, setFilteredInventory] = useState<any[]>([]);
const [filteredStockMovements, setFilteredStockMovements] = useState<any[]>([]);
```

### 2. Filter Functions
```typescript
// Date filter function
const filterDataByDate = (data: any[], dateField: string = 'createdAt') => {
  if (!date) return data;
  
  const filterDate = new Date(date);
  filterDate.setHours(0, 0, 0, 0);
  
  return data.filter((item: any) => {
    const itemDate = new Date(item[dateField] || item.date || item.orderDate);
    itemDate.setHours(0, 0, 0, 0);
    return itemDate >= filterDate;
  });
};

// Entity filter function
const filterDataByEntity = (data: any[], entityField: string = 'entityType') => {
  if (!entity || entity === 'all') return data;
  
  return data.filter((item: any) => {
    const itemEntity = item[entityField] || item.entityType || item.entity?.type;
    return itemEntity === entity;
  });
};
```

### 3. Apply Filters Function
```typescript
const applyFilters = () => {
  // Filter sales orders
  let filteredSales = salesOrders;
  filteredSales = filterDataByDate(filteredSales, 'createdAt');
  filteredSales = filterDataByEntity(filteredSales, 'entityType');
  setFilteredSalesOrders(filteredSales);
  
  // Filter purchase orders
  let filteredPurchase = purchaseOrders;
  filteredPurchase = filterDataByDate(filteredPurchase, 'createdAt');
  filteredPurchase = filterDataByEntity(filteredPurchase, 'entityType');
  setFilteredPurchaseOrders(filteredPurchase);
  
  // Filter inventory (entity only)
  let filteredInv = inventory;
  filteredInv = filterDataByEntity(filteredInv, 'entityType');
  setFilteredInventory(filteredInv);
  
  // Filter stock movements
  let filteredMovements = stockMovements;
  filteredMovements = filterDataByDate(filteredMovements, 'createdAt');
  filteredMovements = filterDataByEntity(filteredMovements, 'entityType');
  setFilteredStockMovements(filteredMovements);
  
  // Process filtered data for charts
  processSalesDataWithData(filteredSales);
  processPurchaseDataWithData(filteredPurchase);
};
```

### 4. Auto-apply Filters
```typescript
useEffect(() => {
  if (salesOrders.length > 0 || purchaseOrders.length > 0) {
    applyFilters();
  }
}, [date, entity, salesOrders, purchaseOrders, inventory, stockMovements]);
```

## UI Updates

### 1. Filter Controls
```typescript
<div className="flex gap-2 mb-4">
  <Input
    type="date"
    value={date}
    onChange={(e) => setDate(e.target.value)}
    className="w-40"
    placeholder="Filter by date"
  />
  <Select value={entity} onValueChange={setEntity}>
    <SelectTrigger className="w-48">
      <SelectValue placeholder="Select Entity" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">All Entities</SelectItem>
      <SelectItem value="koperasi">Koperasi</SelectItem>
      <SelectItem value="dapur">Dapur</SelectItem>
      <SelectItem value="supplier">Supplier</SelectItem>
      <SelectItem value="sekolah">Sekolah</SelectItem>
    </SelectContent>
  </Select>
  {isFilterActive && (
    <Button 
      variant="outline" 
      onClick={resetFilters}
      className="text-red-600 hover:text-red-700"
    >
      Reset Filters
    </Button>
  )}
</div>
```

### 2. Filter Indicators
- **Summary Cards**: Menampilkan jumlah data yang difilter vs total
- **Table Footers**: Menampilkan total dari data yang difilter
- **Empty States**: Pesan yang berbeda ketika tidak ada data yang match filter

## Data Flow

### 1. Initial Load
1. Load semua data dari API
2. Set original data ke state
3. Apply filters (jika ada)
4. Set filtered data ke state terpisah

### 2. Filter Changes
1. User mengubah date atau entity filter
2. useEffect trigger applyFilters()
3. Filter semua data berdasarkan criteria
4. Update filtered data states
5. Re-process data untuk charts

### 3. Reset Filters
1. User klik "Reset Filters"
2. Clear date dan entity values
3. useEffect trigger applyFilters()
4. Set filtered data sama dengan original data

## Features by Report Type

### 1. Summary Report
- **Sales Total**: Menggunakan `filteredSalesOrders`
- **Purchase Total**: Menggunakan `filteredPurchaseOrders`
- **Orders Count**: Menggunakan `filteredSalesOrders.length`
- **PR Count**: Menggunakan `filteredPurchaseOrders.length`
- **Filter Indicators**: Menampilkan "Filtered from X total orders"

### 2. Sales Report
- **Chart Data**: Menggunakan processed `salesData` (dari filtered data)
- **Table Data**: Menggunakan `salesData`
- **Totals**: Dihitung dari filtered data

### 3. Purchase Report
- **Chart Data**: Menggunakan processed `purchaseData` (dari filtered data)
- **Table Data**: Menggunakan `purchaseData`
- **Totals**: Dihitung dari filtered data

### 4. Inventory Report
- **Table Data**: Menggunakan `filteredInventory`
- **Entity Filter Only**: Tidak ada date filter untuk inventory
- **Filter Indicators**: Menampilkan "(from X total)" di footer

### 5. Product Movement Report
- **Table Data**: Menggunakan `filteredStockMovements`
- **Date & Entity Filter**: Kedua filter berlaku
- **Filter Indicators**: Menampilkan "(from X total)" di footer

## Debugging & Logging

### 1. Console Logs
```typescript
console.log('ReportsModule: Applying filters - Date:', date, 'Entity:', entity);
console.log('ReportsModule: Filtered data counts:', {
  sales: filteredSales.length,
  purchase: filteredPurchase.length,
  inventory: filteredInv.length,
  movements: filteredMovements.length
});
```

### 2. Filter Status
```typescript
const isFilterActive = date || entity;
```

## Export Integration

### 1. Excel Export
- Export menggunakan filtered data
- Menyertakan filter information di sheet

### 2. PDF Export
- Export menggunakan filtered data
- Menyertakan filter criteria di header

## Performance Considerations

### 1. Efficient Filtering
- Filter diterapkan hanya ketika data berubah
- Menggunakan useEffect untuk auto-apply
- Memisahkan original dan filtered data

### 2. Memory Management
- Tidak duplikasi data besar
- Filter diterapkan secara lazy
- Cleanup ketika component unmount

## Future Enhancements

### 1. Advanced Filters
- Date range picker
- Multiple entity selection
- Product category filter
- Status filter

### 2. Filter Presets
- Save filter combinations
- Quick filter buttons
- Filter templates

### 3. Filter Analytics
- Filter usage statistics
- Popular filter combinations
- Filter performance metrics 