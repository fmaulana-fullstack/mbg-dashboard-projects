# Printer Settings Integration Documentation

## Overview

Printer Settings telah berhasil diintegrasikan ke dalam sistem MBG Food ERP untuk memberikan kontrol penuh atas layout dan format dokumen yang dicetak. Fitur ini memungkinkan pengguna untuk mengkustomisasi tampilan dokumen sesuai kebutuhan bisnis mereka.

## Fitur yang Diintegrasikan

### 1. Sales Module Integration
- **Sales Order Printing**: Menggunakan printer settings untuk layout custom
- **Delivery Note Printing**: Dengan QR code tracking dan layout yang dapat dikustomisasi
- **Data Mapping**: Otomatis memetakan data produk, customer, dan informasi lainnya

### 2. Purchase Module Integration
- **Purchase Request Printing**: Layout custom untuk PR
- **Purchase Order Printing**: Format profesional dengan supplier information
- **Goods Receipt Note Printing**: Layout untuk GRN dengan warehouse information

### 3. Product Module Integration
- **Barcode Label Printing**: Layout custom untuk label barcode produk
- **QR Code Label Printing**: Format label QR code yang dapat dikustomisasi
- **Product Information**: Otomatis menampilkan nama produk, kode, dan kategori

## Cara Penggunaan

### 1. Setup Printer Settings
1. Buka menu **Printer Settings** di sidebar
2. Pilih **Document Type** yang ingin dikustomisasi
3. Atur layout sesuai kebutuhan:
   - Paper size dan orientation
   - Margins dan font settings
   - Header dan footer configuration
   - Document-specific settings (barcode, QR code, table borders)

### 2. Menggunakan Print Function
1. Buka modul yang sesuai (Sales, Purchase, Product)
2. Klik tombol **Print** pada item yang ingin dicetak
3. Sistem akan otomatis menggunakan printer settings yang telah dikonfigurasi
4. Dokumen akan dicetak dengan layout custom

### 3. Document Types yang Didukung

#### Sales Documents
- `sales_order`: Sales Order dengan customer information
- `delivery_note`: Delivery Note dengan QR code tracking

#### Purchase Documents
- `purchase_request`: Purchase Request dengan dapur information
- `purchase_order`: Purchase Order dengan supplier information
- `goods_receipt`: Goods Receipt Note dengan warehouse information

#### Product Documents
- `barcode_label`: Label barcode untuk produk
- `qr_label`: Label QR code untuk produk

#### Report Documents
- `inventory_report`: Laporan inventory
- `sales_report`: Laporan penjualan

## Technical Implementation

### 1. Service Integration
```typescript
// Menggunakan printer settings service
import { usePrinterSettings } from "@/hooks/usePrinterSettings";

const { printDocument } = usePrinterSettings();

// Print dengan layout custom
await printDocument('sales_order', {
  ...documentData,
  entityName: user?.entityName || 'MBG System',
  customerName: customerName,
  items: itemsWithProductNames
});
```

### 2. Data Mapping
Sistem otomatis memetakan data dari database ke format yang sesuai untuk printing:
- Product names dari product IDs
- Customer/supplier names dari entity IDs
- Warehouse information
- QR codes dan barcodes

### 3. Error Handling
- Graceful error handling untuk print failures
- User-friendly error messages
- Fallback ke default layout jika printer settings tidak ditemukan

## Layout Customization Options

### 1. Paper Settings
- **Size**: A4, A5, Letter, Legal, 80mm, 58mm, Custom
- **Orientation**: Portrait, Landscape
- **Margins**: Top, Right, Bottom, Left dengan unit mm/inch

### 2. Font Settings
- **Family**: Font family untuk dokumen
- **Size**: Font size untuk body text
- **Header Size**: Font size untuk header
- **Title Size**: Font size untuk title

### 3. Header & Footer
- **Header**: Enable/disable, logo, entity name, custom text
- **Footer**: Enable/disable, page numbers, custom text

### 4. Document Settings
- **Barcode**: Show/hide, size configuration
- **QR Code**: Show/hide, size configuration
- **Table Borders**: Enable/disable table borders
- **Table Header Background**: Custom background color
- **Alternate Row Color**: Color for alternating table rows

## Benefits

### 1. Consistency
- Layout yang konsisten di seluruh dokumen
- Branding yang seragam
- Professional appearance

### 2. Flexibility
- Mudah dikustomisasi tanpa coding
- Multiple layouts untuk berbagai kebutuhan
- Entity-specific settings

### 3. Efficiency
- Print langsung dari modul yang ada
- Tidak perlu export ke format lain
- Batch printing support

### 4. Cost Savings
- Mengurangi penggunaan kertas
- Optimized layout untuk berbagai ukuran kertas
- Professional printing tanpa software tambahan

## Troubleshooting

### Common Issues

1. **Print tidak muncul**
   - Cek printer settings untuk document type
   - Pastikan browser mengizinkan popup
   - Cek console untuk error messages

2. **Layout tidak sesuai**
   - Review printer settings configuration
   - Cek paper size dan orientation
   - Verify margins settings

3. **Data tidak lengkap**
   - Pastikan semua required fields terisi
   - Cek data mapping di service
   - Verify entity information

### Debug Mode
Aktifkan debug mode untuk melihat detail proses printing:
```typescript
// Di browser console
localStorage.setItem('printer-debug', 'true');
```

## Future Enhancements

### 1. Advanced Features
- Template designer dengan drag & drop
- Preview sebelum printing
- Batch printing untuk multiple documents
- Email integration untuk digital copies

### 2. Additional Document Types
- Invoice templates
- Receipt templates
- Report templates
- Certificate templates

### 3. Integration Improvements
- Real-time preview
- Template sharing antar entity
- Version control untuk templates
- Import/export templates

## Support

Untuk bantuan teknis atau pertanyaan tentang printer settings:
1. Cek dokumentasi ini
2. Review error messages di console
3. Hubungi tim development untuk issues yang kompleks

---

**Last Updated**: December 2024
**Version**: 1.0.0
**Author**: MBG Development Team 