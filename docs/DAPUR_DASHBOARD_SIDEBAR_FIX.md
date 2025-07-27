# Dapur Dashboard Sidebar Fix

## 🎯 **Masalah**
Di dapur dashboard masih ada bug di sidebar dimana muncul 2 modul:
1. **Dashboard** 
2. **Dapur Dashboard**

Ini menyebabkan kebingungan karena seharusnya hanya ada satu modul dashboard saja.

## 🔍 **Root Cause Analysis**

### **Masalah Utama:**
- Ada 2 modul terpisah yang menampilkan dashboard dapur:
  - Modul `"dashboard"` - Dashboard utama (menampilkan DapurDashboard untuk user dapur)
  - Modul `"dapur"` - Modul dashboard dapur terpisah (redundan)

### **Konfigurasi Sebelum:**
```typescript
// MODULE_ACCESS Configuration
dapur: {
  ahligizi: ["dashboard", "dapur", "products", "manufacturing", "purchase"],
  akunting: ["dashboard", "dapur", "products", "purchase", "inventory", "reports"],
}

// Fallback Modules
dapur: ["dashboard", "dapur", "products", "purchase", "inventory", "warehouse", "manufacturing", "reports", "printerSettings"],
ahligizi: ["dashboard", "dapur", "products", "purchase", "manufacturing", "printerSettings"],

// Dapur Module Configuration
dapur: {
  id: "dapur",
  name: "Dapur Dashboard",
  isActive: true, // ✅ Enabled
  route: "/dapur",
}
```

## ✅ **Solusi yang Diterapkan**

### **1. Update MODULE_ACCESS Configuration**
**File**: `src/lib/modules.ts`

#### **Sebelum:**
```typescript
dapur: {
  ahligizi: ["dashboard", "dapur", "products", "manufacturing", "purchase"],
  akunting: ["dashboard", "dapur", "products", "purchase", "inventory", "reports"],
}
```

#### **Sesudah:**
```typescript
dapur: {
  ahligizi: ["dashboard", "products", "manufacturing", "purchase"],
  akunting: ["dashboard", "products", "purchase", "inventory", "reports"],
}
```

### **2. Update Fallback Modules Configuration**
**File**: `src/lib/modules.ts`

#### **Sebelum:**
```typescript
dapur: ["dashboard", "dapur", "products", "purchase", "inventory", "warehouse", "manufacturing", "reports", "printerSettings"],
ahligizi: ["dashboard", "dapur", "products", "purchase", "manufacturing", "printerSettings"],
```

#### **Sesudah:**
```typescript
dapur: ["dashboard", "products", "purchase", "inventory", "warehouse", "manufacturing", "reports", "printerSettings"],
ahligizi: ["dashboard", "products", "purchase", "manufacturing", "printerSettings"],
```

### **3. Disable Dapur Module**
**File**: `src/lib/modules.ts`

#### **Sebelum:**
```typescript
dapur: {
  id: "dapur",
  name: "Dapur Dashboard",
  isActive: true, // ✅ Enabled
  route: "/dapur",
}
```

#### **Sesudah:**
```typescript
dapur: {
  id: "dapur",
  name: "Dapur Dashboard",
  isActive: false, // ❌ Disabled - now handled by main dashboard
  route: "/dapur",
}
```

### **4. Remove Entity-Specific Visible Logic**
**File**: `src/lib/modules.ts`

#### **Sebelum:**
```typescript
// Untuk entity dapur, tambahkan modul dapur ke alwaysVisible
const entitySpecificVisible = entityType === "dapur" ? ["dapur"] : [];
const finalModuleIds = Array.from(
  new Set([...allowedModuleIds, ...alwaysVisible, ...entitySpecificVisible])
);
```

#### **Sesudah:**
```typescript
// Gabungkan dan hilangkan duplikat
const finalModuleIds = Array.from(
  new Set([...allowedModuleIds, ...alwaysVisible])
);
```

### **5. Fix Default Route for Dapur Users**
**File**: `src/utils/routeUtils.ts`

#### **Sebelum:**
```typescript
case 'dapur':
  // Dapur users should go to their dedicated dashboard
  return '/dapur';
  
case 'ahligizi':
  // Ahli gizi should go to dapur dashboard
  return '/dapur';
```

#### **Sesudah:**
```typescript
case 'dapur':
  // Dapur users should go to main dashboard (will show DapurDashboard)
  return '/';
  
case 'ahligizi':
  // Ahli gizi should go to main dashboard (will show DapurDashboard)
  return '/';
```

## 🎯 **Hasil yang Diharapkan**

### **Untuk User Dapur:**
- ✅ **Dashboard** muncul di sidebar (hanya 1 modul dashboard)
- ✅ **Dashboard** border/indikator aktif menyala ketika diklik
- ❌ **Dapur Dashboard** tidak muncul lagi di sidebar
- ✅ **Products** muncul di sidebar
- ✅ **Purchase** muncul di sidebar
- ✅ **Inventory** muncul di sidebar
- ✅ **Manufacturing** muncul di sidebar
- ✅ **Reports** muncul di sidebar
- ✅ **Printer Settings** muncul di sidebar

### **Dashboard Routing Logic:**
- User dapur mengklik **Dashboard** → Menampilkan `DapurDashboard.tsx`
- User koperasi mengklik **Dashboard** → Menampilkan `KoperasiDashboard.tsx`
- User supplier mengklik **Dashboard** → Menampilkan `SupplierDashboard.tsx`
- Superadmin mengklik **Dashboard** → Menampilkan `SuperAdminDashboard.tsx`

## 🔧 **Technical Details**

### **Dashboard Component Logic:**
```typescript
// Di Dashboard.tsx
if (userRole === "dapur" || userRole === "ahligizi" || user?.entityType === "dapur") {
  return <DapurDashboard />;
}

if (userRole === "koperasi" || userRole === "operasional" || user?.entityType === "koperasi") {
  return <KoperasiDashboard />;
}
```

### **Module Loading Flow:**
1. **User Login** → Role dan Entity Type terdeteksi
2. **getModulesForEntityRole()** → Cek mapping khusus entity + role
3. **MODULE_ACCESS Check** → Jika ada mapping, gunakan itu
4. **Always Visible** → Tambahkan dashboard, invoice, printer settings
5. **AppSidebar** → Render modul yang tersedia
6. **Dashboard Click** → Navigate ke `/` (root)
7. **Dashboard Component** → Conditional rendering berdasarkan role/entity
8. **Sidebar Active State** → `location.pathname === "/"` → `isActive = true`

## 🧪 **Testing**

### **Test Cases:**
1. **Dapur Ahligizi Login** → Hanya Dashboard muncul, tidak ada Dapur Dashboard
2. **Dapur Akunting Login** → Hanya Dashboard muncul, tidak ada Dapur Dashboard
3. **Klik Dashboard** → Menampilkan DapurDashboard.tsx
4. **Dashboard Border** → Border/indikator aktif menyala ketika Dashboard diklik
5. **Sidebar Navigation** → Tidak ada duplikasi modul dashboard

### **Verification Steps:**
1. Login dengan user dapur
2. Periksa sidebar navigation
3. Pastikan hanya ada 1 modul "Dashboard"
4. Klik modul Dashboard untuk memastikan routing ke DapurDashboard
5. Periksa apakah border/indikator aktif menyala pada modul Dashboard
6. Periksa apakah tidak ada modul "Dapur Dashboard" di sidebar

## 📝 **Notes**

### **Important Considerations:**
- **Dashboard** sekarang menjadi satu-satunya modul dashboard di sidebar
- **Conditional rendering** di Dashboard.tsx menangani routing ke dashboard yang sesuai
- **Dapur Module** dinonaktifkan tapi tidak dihapus untuk kompatibilitas
- **Fallback mechanism** tetap berfungsi untuk role yang tidak ada di mapping

### **Future Enhancements:**
- Jika diperlukan, modul "dapur" bisa dihapus sepenuhnya dari kode
- Tambahkan analytics dan metrics yang lebih detail di dashboard
- Implementasi dashboard yang lebih dinamis berdasarkan permissions

## ✅ **Conclusion**

Dengan perubahan ini, sidebar dapur dashboard sekarang hanya menampilkan satu modul "Dashboard" yang akan otomatis menampilkan DapurDashboard.tsx ketika diklik. Tidak ada lagi duplikasi modul dashboard yang membingungkan user. 