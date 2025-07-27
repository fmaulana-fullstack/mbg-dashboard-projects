# Drag & Drop Printer Settings Features

## Overview

Fitur drag and drop telah ditambahkan ke modul Printer Settings untuk memberikan pengalaman yang lebih interaktif dan user-friendly dalam mengelola pengaturan printer dan template.

## Fitur yang Ditambahkan

### 1. 🎯 Draggable Settings List

#### **Fitur Utama:**
- **Reorder Settings**: Drag and drop untuk mengatur ulang urutan pengaturan printer
- **Visual Feedback**: Indikator visual saat dragging dengan opacity dan shadow
- **Grip Handle**: Icon grip untuk menunjukkan item yang bisa di-drag
- **Smooth Animation**: Transisi halus saat reordering

#### **Cara Penggunaan:**
1. Hover pada item pengaturan printer
2. Klik dan drag pada icon grip (⋮⋮) di sebelah kiri
3. Pindahkan ke posisi yang diinginkan
4. Lepas untuk menyelesaikan reordering

#### **Komponen:**
```tsx
<DraggableList
  items={filteredSettings}
  onReorder={handleReorderSettings}
  renderItem={(item) => (
    // Custom item rendering
  )}
  itemClassName="cursor-move"
/>
```

### 2. 🎨 Template Builder dengan Drag & Drop

#### **Fitur Utama:**
- **Element Library**: Panel elemen yang bisa di-drag ke canvas
- **Canvas Area**: Area kerja untuk menyusun template
- **Properties Panel**: Panel untuk mengatur properti elemen
- **Real-time Preview**: Preview langsung saat mengubah properti

#### **Element Types:**
- **Header**: Elemen header dokumen
- **Text**: Teks statis
- **Field**: Field dinamis (nomor dokumen, tanggal, dll)
- **Table**: Tabel data
- **Barcode**: Barcode generator
- **QR Code**: QR code generator
- **Image**: Gambar/logo

#### **Properties yang Dapat Diatur:**
- Font size, weight, style
- Text alignment (left, center, right)
- Colors (text, background, border)
- Dimensions (width, height)
- Padding dan margin
- Border settings

#### **Cara Penggunaan:**
1. Klik "Create Template" atau "Open Template Builder"
2. Drag elemen dari panel kiri ke canvas
3. Klik elemen untuk mengatur propertinya di panel kanan
4. Drag elemen di canvas untuk mengatur posisi
5. Save template ketika selesai

### 3. 🔧 Technical Implementation

#### **Dependencies:**
```json
{
  "@dnd-kit/core": "^6.3.1",
  "@dnd-kit/sortable": "^10.0.0",
  "@dnd-kit/utilities": "^3.2.2"
}
```

#### **Components Created:**
1. **DraggableList** (`src/components/ui/draggable-list.tsx`)
   - Reusable drag and drop list component
   - Supports keyboard navigation
   - Accessible drag and drop

2. **TemplateBuilder** (`src/components/printer/TemplateBuilder.tsx`)
   - Full-featured template builder
   - Element library and canvas
   - Properties panel
   - Real-time preview

3. **DragDropExample** (`src/components/examples/DragDropExample.tsx`)
   - Demo component untuk testing
   - Contoh penggunaan fitur

#### **Integration:**
- **Printer Settings Page**: Updated dengan drag and drop functionality
- **Templates Tab**: Integrated dengan Template Builder
- **Settings List**: Converted ke DraggableList

### 4. 🎯 User Experience Features

#### **Visual Feedback:**
- **Drag Overlay**: Preview item saat dragging
- **Drop Indicators**: Visual cues untuk drop zones
- **Hover Effects**: Feedback saat hover pada draggable items
- **Loading States**: Loading indicators saat operasi

#### **Accessibility:**
- **Keyboard Navigation**: Support untuk keyboard users
- **Screen Reader**: Proper ARIA labels dan descriptions
- **Focus Management**: Proper focus handling
- **High Contrast**: Support untuk high contrast mode

#### **Performance:**
- **Virtual Scrolling**: Untuk list yang besar
- **Debounced Updates**: Optimized re-renders
- **Lazy Loading**: Load elements on demand

### 5. 🔄 State Management

#### **Settings Reordering:**
```typescript
const handleReorderSettings = (reorderedSettings: PrinterSetting[]) => {
  setSettings(reorderedSettings);
  // Save to backend
  // Show success toast
};
```

#### **Template Management:**
```typescript
const handleSaveTemplate = (template: any) => {
  // Save template to backend
  // Update local state
  // Show success message
};
```

### 6. 🎨 Styling & Theming

#### **CSS Classes:**
- `.cursor-move`: Indikator item bisa di-drag
- `.cursor-grab`: Cursor saat hover
- `.cursor-grabbing`: Cursor saat dragging
- `.shadow-lg`: Shadow effect saat dragging

#### **Responsive Design:**
- **Mobile**: Touch-friendly drag and drop
- **Tablet**: Optimized untuk touch interface
- **Desktop**: Mouse dan keyboard support

### 7. 🧪 Testing & Demo

#### **Demo Component:**
- **DragDropExample**: Component untuk testing fitur
- **Mock Data**: Sample data untuk demonstration
- **Interactive Demo**: Live demo functionality

#### **Test Scenarios:**
1. **Reorder Settings**: Test drag and drop reordering
2. **Template Building**: Test template builder functionality
3. **Properties Panel**: Test element property editing
4. **Save/Load**: Test template save and load
5. **Responsive**: Test pada berbagai screen sizes

### 8. 🚀 Future Enhancements

#### **Planned Features:**
- **Template Categories**: Organize templates by category
- **Template Sharing**: Share templates between users
- **Version Control**: Template versioning
- **Import/Export**: Template import/export functionality
- **Advanced Styling**: More styling options
- **Conditional Elements**: Show/hide elements based on conditions

#### **Performance Optimizations:**
- **Web Workers**: Background processing untuk heavy operations
- **Caching**: Template caching untuk faster loading
- **Compression**: Template data compression
- **Lazy Loading**: Load templates on demand

## Cara Menggunakan

### 1. Reorder Printer Settings
1. Buka halaman Printer Settings
2. Pilih tab "Settings"
3. Drag item menggunakan grip handle (⋮⋮)
4. Pindahkan ke posisi yang diinginkan
5. Lepas untuk menyelesaikan

### 2. Create Custom Template
1. Pilih tab "Templates"
2. Klik "Create Template" atau "Open Template Builder"
3. Drag elemen dari panel kiri ke canvas
4. Klik elemen untuk mengatur properti
5. Arrange elemen sesuai kebutuhan
6. Save template

### 3. Edit Template Properties
1. Klik elemen di canvas
2. Gunakan panel kanan untuk mengatur properti
3. Lihat preview real-time
4. Apply changes

## Troubleshooting

### Common Issues:
1. **Drag not working**: Pastikan menggunakan grip handle
2. **Elements not appearing**: Refresh halaman dan coba lagi
3. **Properties not updating**: Klik elemen terlebih dahulu
4. **Template not saving**: Check network connection

### Browser Support:
- Chrome 88+
- Firefox 85+
- Safari 14+
- Edge 88+

## Conclusion

Fitur drag and drop telah berhasil diimplementasikan dengan baik, memberikan pengalaman yang lebih interaktif dan user-friendly untuk mengelola printer settings dan template. Fitur ini mendukung accessibility dan responsive design, serta siap untuk enhancement di masa depan. 