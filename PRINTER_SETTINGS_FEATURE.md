# Printer Settings Feature - MBG Food ERP

## Overview

The Printer Settings feature provides advanced printer layout configuration per entity and document type. This allows each entity (Yayasan, Dapur, Supplier, etc.) to have their own customized printer settings for different document types.

## Features

### 🎯 Per-Entity Configuration
- Each entity can have its own printer settings
- Entity isolation ensures settings are private to each organization
- Support for multiple document types per entity

### 📄 Document Type Support
- **Sales Order** - Customizable layout for sales orders
- **Delivery Note** - Delivery note printing with QR codes
- **Purchase Order** - Purchase order layouts
- **Goods Receipt Note** - Receipt note printing
- **Invoice** - Invoice layouts
- **Barcode Label** - Product barcode labels
- **QR Code Label** - QR code labels for tracking
- **Inventory Report** - Stock reports
- **Sales Report** - Sales analytics reports
- **Purchase Report** - Purchase analytics reports
- **General Document** - Default document layout

### 🎨 Advanced Layout Options

#### Basic Settings
- **Printer Name** - Specify target printer
- **Paper Size** - A4, A5, Letter, Legal, 80mm, 58mm, Custom
- **Orientation** - Portrait or Landscape
- **Copies** - Number of copies (1-10)
- **Custom Paper Size** - Width, height, and unit (mm/inch)

#### Margins
- **Top, Right, Bottom, Left** margins in mm or inches
- Precise control over document spacing

#### Font Settings
- **Font Family** - Arial, Helvetica, Times New Roman, etc.
- **Font Size** - Base font size in points
- **Header Size** - Title font size
- **Title Size** - Section title font size

#### Header Configuration
- **Enable/Disable Header**
- **Show Logo** - Include company logo
- **Show Entity Name** - Display entity name
- **Show Date** - Include current date
- **Custom Text** - Additional header text

#### Footer Configuration
- **Enable/Disable Footer**
- **Show Page Number** - Automatic page numbering
- **Show Total Pages** - Page count display
- **Custom Text** - Additional footer text

#### Document Settings
- **Show Barcode** - Include barcode in documents
- **Show QR Code** - Include QR codes for tracking
- **Barcode Size** - Barcode dimensions in pixels
- **QR Code Size** - QR code dimensions in pixels
- **Table Borders** - Enable/disable table borders
- **Table Header Background** - Custom header color
- **Alternate Row Color** - Zebra striping for tables

#### Print Quality
- **DPI** - Print resolution (default: 300)
- **Color Mode** - Color, Grayscale, or Monochrome

## Technical Implementation

### Backend Architecture

#### Database Model
```javascript
// PrinterSetting Model
{
  entityId: String,           // Entity isolation
  entityType: String,         // yayasan, dapur, supplier, etc.
  documentType: String,       // sales_order, delivery_note, etc.
  layout: {
    printerName: String,
    paperSize: String,
    orientation: String,
    copies: Number,
    margins: { top, right, bottom, left, unit },
    font: { family, size, headerSize, titleSize },
    header: { enabled, showLogo, showEntityName, showDate, customText },
    footer: { enabled, showPageNumber, showTotalPages, customText },
    documentSettings: { showBarcode, showQRCode, barcodeSize, qrCodeSize, tableBorders, tableHeaderBg, alternateRowColor },
    dpi: Number,
    colorMode: String
  },
  isDefault: Boolean,
  isActive: Boolean
}
```

#### API Endpoints
- `GET /api/printer-settings` - Get all settings for entity
- `GET /api/printer-settings/:id` - Get specific setting
- `GET /api/printer-settings/default/:documentType` - Get default setting
- `POST /api/printer-settings` - Create new setting
- `PUT /api/printer-settings/:id` - Update setting
- `DELETE /api/printer-settings/:id` - Delete setting
- `PATCH /api/printer-settings/:id/set-default` - Set as default
- `POST /api/printer-settings/:id/duplicate` - Duplicate setting
- `GET /api/printer-settings/export/format` - Export settings

### Frontend Architecture

#### Service Layer
```typescript
// printerSettingService.ts
class PrinterSettingService {
  // CRUD operations
  getPrinterSettings(documentType?: string): Promise<PrinterSetting[]>
  createPrinterSetting(data: CreatePrinterSettingRequest): Promise<PrinterSetting>
  updatePrinterSetting(id: string, data: UpdatePrinterSettingRequest): Promise<PrinterSetting>
  deletePrinterSetting(id: string): Promise<void>
  
  // Default management
  getDefaultPrinterSetting(documentType: string): Promise<PrinterSetting | null>
  setDefaultPrinterSetting(id: string): Promise<PrinterSetting>
  
  // Utility functions
  generateLayoutCSS(layout: PrinterLayout): string
  generateDocumentHTML(layout: PrinterLayout, documentData: any, documentType: string): string
  printDocument(documentType: string, documentData: any, layout?: PrinterLayout): Promise<void>
}
```

#### React Hook
```typescript
// usePrinterSettings.ts
const usePrinterSettings = () => {
  // State management
  const { settings, loading, error } = usePrinterSettings();
  
  // Actions
  const { loadSettings, createSetting, updateSetting, deleteSetting } = usePrinterSettings();
  const { printDocument, generatePrintPreview } = usePrinterSettings();
  
  // Utilities
  const { getDocumentTypeLabel } = usePrinterSettings();
}
```

## Usage Examples

### Creating a New Printer Setting

```typescript
import { usePrinterSettings } from '@/hooks/usePrinterSettings';

const MyComponent = () => {
  const { createSetting } = usePrinterSettings();
  
  const handleCreateSetting = async () => {
    const newSetting = await createSetting({
      documentType: 'sales_order',
      layout: {
        printerName: 'Epson L3110',
        paperSize: 'A4',
        orientation: 'portrait',
        copies: 2,
        margins: { top: 15, right: 10, bottom: 15, left: 10, unit: 'mm' },
        font: { family: 'Arial', size: 12, headerSize: 16, titleSize: 14 },
        header: { enabled: true, showLogo: true, showEntityName: true, showDate: true },
        footer: { enabled: true, showPageNumber: true, showTotalPages: true },
        documentSettings: {
          showBarcode: true,
          showQRCode: true,
          barcodeSize: 100,
          qrCodeSize: 120,
          tableBorders: true,
          tableHeaderBg: '#f2f2f2',
          alternateRowColor: '#f9f9f9'
        },
        dpi: 300,
        colorMode: 'grayscale'
      },
      isDefault: true,
      description: 'Default Sales Order Layout'
    });
  };
};
```

### Printing a Document

```typescript
import { usePrinterSettings } from '@/hooks/usePrinterSettings';

const SalesOrderComponent = () => {
  const { printDocument } = usePrinterSettings();
  
  const handlePrintOrder = async (salesOrder: any) => {
    try {
      await printDocument('sales_order', {
        ...salesOrder,
        entityName: 'Yayasan ABC',
        printDate: new Date().toLocaleDateString()
      });
    } catch (error) {
      console.error('Print failed:', error);
    }
  };
};
```

### Generating Print Preview

```typescript
import { usePrinterSettings } from '@/hooks/usePrinterSettings';

const PrintPreviewComponent = () => {
  const { generatePrintPreview } = usePrinterSettings();
  
  const handlePreview = (documentData: any) => {
    const htmlContent = generatePrintPreview('delivery_note', documentData);
    
    // Open preview in new window
    const previewWindow = window.open('', '_blank');
    if (previewWindow) {
      previewWindow.document.write(htmlContent);
      previewWindow.document.close();
    }
  };
};
```

## Integration with Existing Modules

### Sales Module Integration
```typescript
// In SalesModule.tsx
import { usePrinterSettings } from '@/hooks/usePrinterSettings';

const SalesModule = () => {
  const { printDocument } = usePrinterSettings();
  
  const handlePrintSO = async (so: any) => {
    await printDocument('sales_order', {
      ...so,
      entityName: user.entityName,
      customerName: getCustomerName(so.entityId, so.entityType, sekolahList, dapurList, yayasanList)
    });
  };
  
  const handlePrintDN = async (dn: any) => {
    await printDocument('delivery_note', {
      ...dn,
      entityName: user.entityName,
      qrCode: dn.qrCode
    });
  };
};
```

### Product Module Integration
```typescript
// In ProductModule.tsx
import { usePrinterSettings } from '@/hooks/usePrinterSettings';

const ProductModule = () => {
  const { printDocument } = usePrinterSettings();
  
  const handlePrintBarcode = async (product: Product) => {
    await printDocument('barcode_label', {
      ...product,
      entityName: user.entityName
    });
  };
  
  const handlePrintQR = async (product: Product) => {
    await printDocument('qr_label', {
      ...product,
      entityName: user.entityName
    });
  };
};
```

## Security & Permissions

### Entity Isolation
- Each entity can only access their own printer settings
- Settings are automatically filtered by entity ID and type
- Cross-entity access is prevented through middleware

### Role-Based Access
- **Superadmin**: Full access to all printer settings
- **Yayasan**: Access to their own settings and child entities
- **Dapur**: Access to their own settings
- **Supplier**: Access to their own settings
- **Sekolah**: Read-only access to their settings

### Permission Matrix
| Role | Create | Read | Update | Delete | Set Default | Export |
|------|--------|------|--------|--------|-------------|--------|
| Superadmin | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Yayasan | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Dapur | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Supplier | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Sekolah | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |

## Best Practices

### Setting Management
1. **Create Default Settings**: Always create default settings for each document type
2. **Use Descriptive Names**: Give settings meaningful descriptions
3. **Test Before Production**: Test printer settings with actual documents
4. **Backup Settings**: Export settings regularly for backup

### Layout Design
1. **Consistent Branding**: Use consistent header/footer across document types
2. **Optimize for Paper**: Design layouts that work well with target paper sizes
3. **Consider Print Costs**: Use grayscale for internal documents
4. **Test Print Quality**: Verify DPI settings for your printers

### Performance
1. **Cache Settings**: Cache frequently used settings in frontend
2. **Lazy Loading**: Load settings only when needed
3. **Optimize Images**: Use appropriate image sizes for logos
4. **Minimize API Calls**: Batch operations when possible

## Troubleshooting

### Common Issues

#### Settings Not Loading
- Check entity isolation middleware
- Verify user permissions
- Check network connectivity

#### Print Not Working
- Verify printer name is correct
- Check if printer is online
- Test with browser print dialog

#### Layout Issues
- Check paper size settings
- Verify margin values
- Test with different browsers

#### Performance Issues
- Optimize CSS generation
- Reduce image sizes
- Use appropriate DPI settings

### Debug Mode
Enable debug logging by setting environment variable:
```bash
DEBUG_PRINTER_SETTINGS=true
```

## Future Enhancements

### Planned Features
- **Template Library**: Pre-built templates for common document types
- **Bulk Operations**: Import/export multiple settings
- **Print Queue**: Background print job management
- **Mobile Printing**: Mobile-optimized layouts
- **Cloud Printing**: Integration with cloud print services

### Advanced Features
- **Conditional Formatting**: Dynamic layout based on data
- **Multi-Language Support**: Internationalization for layouts
- **Print Analytics**: Track print usage and costs
- **Custom Fonts**: Support for custom font families
- **Watermarks**: Add watermarks to documents

## Migration Guide

### From Old Printer Settings
1. Export existing settings from old system
2. Import into new printer settings module
3. Update document types to match new schema
4. Test all document types
5. Set default settings for each type

### Data Migration Script
```javascript
// Example migration script
const migratePrinterSettings = async () => {
  const oldSettings = await getOldPrinterSettings();
  
  for (const setting of oldSettings) {
    await createPrinterSetting({
      documentType: mapOldDocumentType(setting.type),
      layout: convertOldLayout(setting.layout),
      isDefault: setting.isDefault,
      description: setting.name
    });
  }
};
```

## Support

For technical support or questions about the Printer Settings feature:

1. **Documentation**: Check this file for detailed information
2. **Code Examples**: Review the examples in this documentation
3. **API Reference**: Check the Swagger documentation
4. **Issue Reporting**: Report bugs through the project issue tracker

---

*Last updated: December 2024*
*Version: 1.0.0* 