import { api } from './apiClient';

// TypeScript interfaces for printer settings
export interface PrinterType {
  _id?: string;
  name: string;
  brand: string;
  model: string;
  type: 'inkjet' | 'laser' | 'thermal' | 'dot_matrix' | '3d' | 'other';
  connectionType: 'usb' | 'network' | 'wifi' | 'bluetooth' | 'parallel' | 'serial';
  supportedPaperSizes: string[];
  maxResolution: string;
  colorSupport: boolean;
  duplexSupport: boolean;
  description?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: string;
  updatedBy?: string;
}

export interface CreatePrinterTypeRequest {
  name: string;
  brand: string;
  model: string;
  type: PrinterType['type'];
  connectionType: PrinterType['connectionType'];
  supportedPaperSizes: string[];
  maxResolution: string;
  colorSupport: boolean;
  duplexSupport: boolean;
  description?: string;
}

export interface UpdatePrinterTypeRequest extends Partial<CreatePrinterTypeRequest> {}

export interface PrinterLayout {
  printerName: string;
  printerTypeId?: string; // Reference to printer type
  paperSize: 'A4' | 'A5' | 'Letter' | 'Legal' | '80mm' | '58mm' | 'Custom';
  customPaperSize?: {
    width: number;
    height: number;
    unit: 'mm' | 'inch';
  };
  orientation: 'portrait' | 'landscape';
  copies: number;
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
    unit: 'mm' | 'inch';
  };
  font: {
    family: string;
    size: number;
    headerSize: number;
    titleSize: number;
  };
  header: {
    enabled: boolean;
    showLogo: boolean;
    showEntityName: boolean;
    showDate: boolean;
    customText?: string;
  };
  footer: {
    enabled: boolean;
    showPageNumber: boolean;
    showTotalPages: boolean;
    customText?: string;
  };
  documentSettings: {
    showBarcode: boolean;
    showQRCode: boolean;
    barcodeSize: number;
    qrCodeSize: number;
    tableBorders: boolean;
    tableHeaderBg: string;
    alternateRowColor: string;
  };
  dpi: number;
  colorMode: 'color' | 'grayscale' | 'monochrome';
}

export interface PrinterSetting {
  _id?: string;
  entityId: string;
  entityType: 'dapur' | 'supplier' | 'sekolah' | 'koperasi';
  entityName: string;
  documentType: 
    | 'sales_order'
    | 'delivery_note' 
    | 'purchase_request'
    | 'purchase_order'
    | 'goods_receipt'
    | 'invoice'
    | 'barcode_label'
    | 'qr_label'
    | 'inventory_report'
    | 'sales_report'
    | 'purchase_report'
    | 'general';
  layout: PrinterLayout;
  template?: {
    name?: string;
    customCSS?: string;
    customHTML?: string;
  };
  isActive: boolean;
  isDefault: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: string;
  updatedBy?: string;
  description?: string;
}

export interface CreatePrinterSettingRequest {
  documentType: PrinterSetting['documentType'];
  layout: PrinterLayout;
  template?: {
    name?: string;
    customCSS?: string;
    customHTML?: string;
  };
  isDefault?: boolean;
  description?: string;
}

export interface UpdatePrinterSettingRequest extends Partial<CreatePrinterSettingRequest> {}

export interface DuplicatePrinterSettingRequest {
  newName?: string;
  newDocumentType?: PrinterSetting['documentType'];
}

// Document type labels for UI
export const DOCUMENT_TYPE_LABELS: Record<PrinterSetting['documentType'], string> = {
  sales_order: 'Sales Order',
  delivery_note: 'Delivery Note',
  purchase_request: 'Purchase Request',
  purchase_order: 'Purchase Order',
  goods_receipt: 'Goods Receipt Note',
  invoice: 'Invoice',
  barcode_label: 'Barcode Label',
  qr_label: 'QR Code Label',
  inventory_report: 'Inventory Report',
  sales_report: 'Sales Report',
  purchase_report: 'Purchase Report',
  general: 'General Document'
};

// Paper size options
export const PAPER_SIZE_OPTIONS = [
  { value: 'A4', label: 'A4 (210 x 297 mm)' },
  { value: 'A5', label: 'A5 (148 x 210 mm)' },
  { value: 'Letter', label: 'Letter (8.5 x 11 inch)' },
  { value: 'Legal', label: 'Legal (8.5 x 14 inch)' },
  { value: '80mm', label: '80mm Receipt' },
  { value: '58mm', label: '58mm Receipt' },
  { value: 'Custom', label: 'Custom Size' }
];

// Font family options
export const FONT_FAMILY_OPTIONS = [
  { value: 'Arial', label: 'Arial' },
  { value: 'Helvetica', label: 'Helvetica' },
  { value: 'Times New Roman', label: 'Times New Roman' },
  { value: 'Courier New', label: 'Courier New' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Verdana', label: 'Verdana' }
];

// Color mode options
export const COLOR_MODE_OPTIONS = [
  { value: 'color', label: 'Color' },
  { value: 'grayscale', label: 'Grayscale' },
  { value: 'monochrome', label: 'Black & White' }
];

// Printer type labels
export const PRINTER_TYPE_LABELS: Record<PrinterType['type'], string> = {
  inkjet: 'Inkjet Printer',
  laser: 'Laser Printer',
  thermal: 'Thermal Printer',
  dot_matrix: 'Dot Matrix Printer',
  '3d': '3D Printer',
  other: 'Other Printer'
};

// Connection type labels
export const CONNECTION_TYPE_LABELS: Record<PrinterType['connectionType'], string> = {
  usb: 'USB',
  network: 'Network/Ethernet',
  wifi: 'Wi-Fi',
  bluetooth: 'Bluetooth',
  parallel: 'Parallel Port',
  serial: 'Serial Port'
};

// Common printer brands
export const PRINTER_BRANDS = [
  'HP', 'Canon', 'Epson', 'Brother', 'Samsung', 'Xerox', 'Lexmark', 'Ricoh', 'Konica Minolta',
  'Sharp', 'Kyocera', 'OKI', 'Toshiba', 'Panasonic', 'Citizen', 'Star', 'Bixolon', 'TSC',
  'Zebra', 'Dymo', 'Other'
];

// Resolution options
export const RESOLUTION_OPTIONS = [
  '300 DPI', '600 DPI', '1200 DPI', '2400 DPI', '4800 DPI', '9600 DPI', 'Other'
];

// Default printer layout
export const DEFAULT_PRINTER_LAYOUT: PrinterLayout = {
  printerName: '',
  paperSize: 'A4',
  orientation: 'portrait',
  copies: 1,
  margins: {
    top: 10,
    right: 10,
    bottom: 10,
    left: 10,
    unit: 'mm'
  },
  font: {
    family: 'Arial',
    size: 12,
    headerSize: 16,
    titleSize: 14
  },
  header: {
    enabled: true,
    showLogo: true,
    showEntityName: true,
    showDate: true
  },
  footer: {
    enabled: true,
    showPageNumber: true,
    showTotalPages: true
  },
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
};

// Enhanced utility functions for ERP standard features

// Utility function to detect popup blocker
export const detectPopupBlocker = (): { blocked: boolean; browser: string; instructions: string } => {
  const testWindow = window.open('', '_blank', 'width=1,height=1');
  const blocked = !testWindow;
  
  if (testWindow) {
    testWindow.close();
  }
  
  // Detect browser
  const userAgent = navigator.userAgent;
  let browser = 'Unknown';
  let instructions = '';
  
  if (userAgent.includes('Chrome')) {
    browser = 'Chrome';
    instructions = 'Click the popup blocker icon in the address bar and select "Always allow popups and redirects" for this site.';
  } else if (userAgent.includes('Firefox')) {
    browser = 'Firefox';
    instructions = 'Go to Settings > Privacy & Security > Permissions > Block pop-up windows and add this site to exceptions.';
  } else if (userAgent.includes('Safari')) {
    browser = 'Safari';
    instructions = 'Go to Safari > Preferences > Websites > Pop-up Windows and allow popups for this site.';
  } else if (userAgent.includes('Edge')) {
    browser = 'Edge';
    instructions = 'Click the popup blocker icon in the address bar and select "Always allow popups and redirects" for this site.';
  }
  
  return { blocked, browser, instructions };
};

// ERP Standard: Printer detection and management
export const detectSystemPrinters = async (): Promise<string[]> => {
  try {
    // In a real implementation, this would use Web USB API or similar
    // For now, return mock printers
    return [
      'Epson L3110',
      'Canon PIXMA MG2570', 
      'HP LaserJet Pro M404n',
      'Brother HL-L2350DW',
      'Default Printer'
    ];
  } catch (error) {
    console.error('Error detecting system printers:', error);
    return ['Default Printer'];
  }
};

// ERP Standard: Print queue management
export interface PrintJob {
  id: string;
  documentType: string;
  printerName: string;
  status: 'pending' | 'printing' | 'completed' | 'failed';
  createdAt: Date;
  priority: 'low' | 'normal' | 'high';
  copies: number;
  progress?: number;
}

// ERP Standard: Template management
export interface PrintTemplate {
  id: string;
  name: string;
  documentType: string;
  layout: PrinterLayout;
  isDefault: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

class PrinterSettingService {
  // Get all printer settings
  async getPrinterSettings(documentType?: string): Promise<PrinterSetting[]> {
    try {
      const params = documentType ? `?documentType=${documentType}` : '';
      const response = await api.get<PrinterSetting[]>(`/printer-settings${params}`);
      
      if (Array.isArray(response)) {
        return response;
      } else {
        console.warn('PrinterSettingService: Unexpected response format:', response);
        return [];
      }
    } catch (error) {
      console.error('Error fetching printer settings:', error);
      throw new Error('Failed to fetch printer settings. Please try again.');
    }
  }

  // Get printer setting by ID
  async getPrinterSettingById(id: string): Promise<PrinterSetting> {
    try {
      const response = await api.get<PrinterSetting>(`/printer-settings/${id}`);
      
      if (response && response._id) {
        return response;
      } else {
        throw new Error('Printer setting not found');
      }
    } catch (error) {
      console.error('Error fetching printer setting by ID:', error);
      throw new Error('Failed to fetch printer setting details. Please try again.');
    }
  }

  // Get default printer setting for document type
  async getDefaultPrinterSetting(documentType: string): Promise<PrinterSetting | null> {
    try {
      const response = await api.get<PrinterSetting>(`/printer-settings/default/${documentType}`);
      
      if (response && response._id) {
        return response;
      } else {
        return null;
      }
    } catch (error: any) {
      if (error.message.includes('404') || error.message.includes('not found')) {
        return null;
      }
      console.error(`Error fetching default printer setting for ${documentType}:`, error);
      return null; // Return null instead of throwing to use fallback
    }
  }

  // Create new printer setting
  async createPrinterSetting(data: CreatePrinterSettingRequest): Promise<PrinterSetting> {
    try {
      const response = await api.post<PrinterSetting>('/printer-settings', data);
      
      if (response && response._id) {
        return response;
      } else {
        throw new Error('Failed to create printer setting - invalid response');
      }
    } catch (error) {
      console.error('Error creating printer setting:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to create printer setting. Please try again.');
    }
  }

  // Update printer setting
  async updatePrinterSetting(id: string, data: UpdatePrinterSettingRequest): Promise<PrinterSetting> {
    try {
      const response = await api.put<PrinterSetting>(`/printer-settings/${id}`, data);
      
      if (response && response._id) {
        return response;
      } else {
        throw new Error('Failed to update printer setting - invalid response');
      }
    } catch (error) {
      console.error('Error updating printer setting:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to update printer setting. Please try again.');
    }
  }

  // Delete printer setting
  async deletePrinterSetting(id: string): Promise<boolean> {
    try {
      // Backend returns 204 (no content) for successful delete
      await api.delete<any>(`/printer-settings/${id}`);
      
      // If we reach here, delete was successful (no exception thrown)
      return true;
    } catch (error) {
      console.error('Error deleting printer setting:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to delete printer setting. Please try again.');
    }
  }

  // Set default printer setting
  async setDefaultPrinterSetting(id: string): Promise<PrinterSetting> {
    try {
      const response = await api.patch<PrinterSetting>(`/printer-settings/${id}/set-default`, {});
      
      if (response && response._id) {
        return response;
      } else {
        throw new Error('Failed to set default printer setting - invalid response');
      }
    } catch (error) {
      console.error('Error setting default printer setting:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to set default printer setting. Please try again.');
    }
  }

  // Create default printer setting for current user
  async createDefaultPrinterSetting(documentType: string): Promise<PrinterSetting> {
    try {
      const response = await api.post<PrinterSetting>('/printer-settings/initialize/current-user', {
        documentType
      });
      
      if (response && response._id) {
        return response;
      } else {
        throw new Error('Failed to create default printer setting - invalid response');
      }
    } catch (error) {
      console.error('Error creating default printer setting:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to create default printer setting. Please try again.');
    }
  }

  // Duplicate printer setting
  async duplicatePrinterSetting(id: string, data: DuplicatePrinterSettingRequest): Promise<PrinterSetting> {
    try {
      const response = await api.post<PrinterSetting>(`/printer-settings/${id}/duplicate`, data);
      
      if (response && response._id) {
        return response;
      } else {
        throw new Error('Failed to duplicate printer setting - invalid response');
      }
    } catch (error) {
      console.error('Error duplicating printer setting:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to duplicate printer setting. Please try again.');
    }
  }

  // Export printer settings
  async exportPrinterSettings(format: 'json' | 'csv' = 'json'): Promise<any> {
    try {
      const response = await api.get(`/printer-settings/export/format?format=${format}`);
      return response;
    } catch (error) {
      console.error('Error exporting printer settings:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to export printer settings. Please try again.');
    }
  }

  // Generate CSS for printer layout
  generateLayoutCSS(layout: PrinterLayout): string {
    const { margins, font, documentSettings } = layout;
    
    return `
      @media print {
        @page {
          size: ${layout.paperSize} ${layout.orientation};
          margin: ${margins.top}${margins.unit} ${margins.right}${margins.unit} ${margins.bottom}${margins.unit} ${margins.left}${margins.unit};
        }
        
        body {
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        
        /* Hide browser-added headers and footers */
        .browser-header, .browser-footer {
          display: none !important;
        }
        
        /* Prevent page breaks inside table rows */
        tr {
          page-break-inside: avoid;
        }
        
        /* Allow page breaks between sections */
        .page-break {
          page-break-before: always;
        }
        
        /* Ensure content fits on page */
        .content-wrapper {
          max-width: 100%;
          overflow: hidden;
        }
        
        /* Prevent text overflow */
        * {
          overflow-wrap: break-word;
          word-wrap: break-word;
        }
        
        /* Ensure tables don't overflow */
        table {
          table-layout: fixed;
          width: 100%;
        }
        
        /* Responsive text sizing */
        @media print and (max-width: 210mm) {
          body {
            font-size: ${Math.max(font.size - 2, 8)}px;
          }
          .header h1 {
            font-size: ${Math.max(font.headerSize - 4, 16)}px;
          }
          .header h2 {
            font-size: ${Math.max(font.titleSize - 4, 12)}px;
          }
        }
      }
      
      body {
        font-family: ${font.family}, sans-serif;
        font-size: ${font.size}px;
        line-height: 1.4;
        margin: 0;
        padding: 0;
        color: ${layout.colorMode === 'monochrome' ? '#000' : '#333'};
        overflow-wrap: break-word;
        word-wrap: break-word;
      }
      
      .header {
        font-size: ${font.headerSize}px;
        font-weight: bold;
        text-align: center;
        margin-bottom: 20px;
        ${layout.header.enabled ? '' : 'display: none;'}
      }
      
      .title {
        font-size: ${font.titleSize}px;
        font-weight: bold;
        margin-bottom: 15px;
      }
      
      .info-section {
        margin-bottom: 20px;
      }
      
      .info-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 5px;
        flex-wrap: wrap;
      }
      
      .info-label {
        font-weight: bold;
        min-width: 120px;
        flex-shrink: 0;
      }
      
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
        table-layout: fixed;
        ${documentSettings.tableBorders ? 'border: 1px solid #000;' : ''}
      }
      
      th, td {
        padding: 8px;
        text-align: left;
        overflow-wrap: break-word;
        word-wrap: break-word;
        ${documentSettings.tableBorders ? 'border: 1px solid #000;' : ''}
      }
      
      th {
        background-color: ${documentSettings.tableHeaderBg};
        font-weight: bold;
      }
      
      tr:nth-child(even) {
        background-color: ${documentSettings.alternateRowColor};
      }
      
      .barcode, .qr-code {
        text-align: center;
        margin: 10px 0;
      }
      
      .barcode img, .qr-code img {
        max-width: ${documentSettings.barcodeSize}px;
        height: auto;
      }
      
      .footer {
        margin-top: 30px;
        text-align: center;
        font-size: ${font.size - 2}px;
        ${layout.footer.enabled ? '' : 'display: none;'}
      }
      
      .signature-section {
        display: flex;
        justify-content: space-between;
        margin-top: 50px;
        flex-wrap: wrap;
      }
      
      .signature-box {
        text-align: center;
        width: 30%;
        min-width: 150px;
        margin-bottom: 20px;
      }
      
      .signature-line {
        border-top: 1px solid #000;
        margin-top: 30px;
        padding-top: 5px;
      }
      
      @media print {
        body { background: none; }
        .no-print { display: none; }
      }
    `;
  }

  // Generate HTML template for document
  generateDocumentHTML(
    layout: PrinterLayout,
    documentData: any,
    documentType: PrinterSetting['documentType']
  ): string {
    const css = this.generateLayoutCSS(layout);
    // If invoice, force showLogo to false
    if (documentType === 'invoice' && layout.header.showLogo) {
      layout = { ...layout, header: { ...layout.header, showLogo: false } };
    }
    
    // Generate document-specific content
    let documentContent = '';
    switch (documentType) {
      case 'sales_order':
        documentContent = this.generateSalesOrderHTML(documentData, layout);
        break;
      case 'delivery_note':
        documentContent = this.generateDeliveryNoteHTML(documentData, layout);
        break;
      case 'purchase_request':
        documentContent = this.generatePurchaseRequestHTML(documentData, layout);
        break;
      case 'purchase_order':
        documentContent = this.generatePurchaseOrderHTML(documentData, layout);
        break;
      case 'goods_receipt':
        documentContent = this.generateGoodsReceiptHTML(documentData, layout);
        break;
      case 'invoice':
        documentContent = this.generateInvoiceHTML(documentData, layout);
        break;
      case 'barcode_label':
        documentContent = this.generateBarcodeLabelHTML(documentData, layout);
        break;
      case 'qr_label':
        documentContent = this.generateQRLabelHTML(documentData, layout);
        break;
      case 'inventory_report':
        documentContent = this.generateInventoryReportHTML(documentData, layout);
        break;
      case 'sales_report':
        documentContent = this.generateSalesReportHTML(documentData, layout);
        break;
      default:
        documentContent = this.generateGeneralDocumentHTML(documentData, layout);
    }
    
    const { header, footer } = layout;
    
    let headerHTML = '';
    // Skip header for invoice to avoid duplicate "INVOICE" text
    if (header.enabled && documentType !== 'invoice') {
      headerHTML = `
        <div class="header">
          ${header.showLogo ? '' : ''}
          ${header.showEntityName ? `<div class="entity-name">${documentData.entityName || ''}</div>` : ''}
          ${header.customText ? `<div class="custom-text">${header.customText}</div>` : ''}
        </div>
      `;
    }

    let footerHTML = '';
    // Skip footer for invoice to avoid showing localhost URL
    if (footer.enabled && documentType !== 'invoice') {
      footerHTML = `
        <div class="footer">
          ${footer.customText ? `<div class="custom-text">${footer.customText}</div>` : ''}
          ${footer.showPageNumber ? '<div class="page-info">Page <span class="page-number"></span>' : ''}
          ${footer.showTotalPages ? ' of <span class="total-pages"></span>' : ''}
          ${footer.showPageNumber ? '</div>' : ''}
        </div>
      `;
    }
    
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${documentType.replace('_', ' ').toUpperCase()}</title>
          <style>
            ${css}
            
            /* Additional print-specific styles */
            @media print {
              @page {
                margin: 15mm;
                size: A4;
              }
              body {
                margin: 0;
                padding: 0;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              /* Hide browser timestamps and URLs */
              .browser-header, .browser-footer {
                display: none !important;
              }
              /* Ensure content fits properly */
              .content {
                max-width: 100%;
                overflow: hidden;
              }
              /* Prevent orphaned elements */
              h1, h2, h3, h4, h5, h6 {
                page-break-after: avoid;
              }
              /* Allow page breaks between major sections */
              .page-break {
                page-break-before: always;
              }
              /* Prevent page breaks inside important elements */
              table, tr, .signature-section {
                page-break-inside: avoid;
              }
            }
            
            /* Screen styles for preview */
            @media screen {
              body {
                background: #f5f5f5;
                padding: 20px;
              }
              .content {
                background: white;
                max-width: 800px;
                margin: 0 auto;
                padding: 20px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                border-radius: 8px;
              }
            }
          </style>
        </head>
        <body>
          <div class="content-wrapper">
            ${headerHTML}
            <div class="content">
              ${documentContent}
            </div>
            ${footerHTML}
          </div>
          <script>
            // Auto-print functionality
            window.onload = function() {
              setTimeout(function() {
                window.print();
                window.close();
              }, 500);
            };
          </script>
        </body>
      </html>
    `;
  }

  // Print document with custom layout
  async printDocument(documentType: PrinterSetting['documentType'], documentData: any, customLayout?: PrinterLayout): Promise<void> {
    try {
      // Get default printer setting for document type
      let defaultSetting = await this.getDefaultPrinterSetting(documentType);
      
      // If no default setting found, try to create one
      if (!defaultSetting) {
        try {
          await this.createDefaultPrinterSetting(documentType);
          defaultSetting = await this.getDefaultPrinterSetting(documentType);
        } catch (createError) {
          }
      }
      
      const layout = customLayout || defaultSetting?.layout || DEFAULT_PRINTER_LAYOUT;
      
      // Generate HTML content with custom layout
      const htmlContent = this.generateDocumentHTML(layout, documentData, documentType);
      
      // Remove any existing print frames first
      const existingFrames = document.querySelectorAll('iframe[data-print-frame]');
      existingFrames.forEach(frame => {
        if (document.body.contains(frame)) {
          document.body.removeChild(frame);
        }
      });
      
      // Create a temporary iframe for printing
      const printFrame = document.createElement('iframe');
      printFrame.setAttribute('data-print-frame', 'true');
      printFrame.style.position = 'fixed';
      printFrame.style.top = '-9999px';
      printFrame.style.left = '-9999px';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = 'none';
      printFrame.style.visibility = 'hidden';
      
      document.body.appendChild(printFrame);
      
      // Write HTML content to iframe
      if (printFrame.contentWindow) {
        printFrame.contentWindow.document.write(htmlContent);
        printFrame.contentWindow.document.close();
        
        // Flag to prevent multiple print attempts
        let printAttempted = false;
        
        // Function to cleanup iframe
        const cleanupFrame = () => {
          if (document.body.contains(printFrame)) {
            document.body.removeChild(printFrame);
          }
        };
        
        // Wait for content to load then print
        printFrame.onload = () => {
          if (printAttempted) return; // Prevent multiple attempts
          printAttempted = true;
          
          try {
            // Add event listener for print dialog close
            const printWindow = printFrame.contentWindow;
            if (printWindow) {
              printWindow.addEventListener('afterprint', cleanupFrame);
              printWindow.addEventListener('beforeunload', cleanupFrame);
            }
            
            // Trigger print
            printFrame.contentWindow?.print();
            
            // Fallback cleanup after a delay
            setTimeout(cleanupFrame, 2000);
          } catch (e) {
            console.error('Iframe print failed:', e);
            cleanupFrame();
            throw e;
          }
        };
        
        // Fallback if onload doesn't fire within reasonable time
        setTimeout(() => {
          if (!printAttempted && document.body.contains(printFrame)) {
            printAttempted = true;
            try {
              printFrame.contentWindow?.print();
              setTimeout(cleanupFrame, 2000);
            } catch (e) {
              console.error('Iframe print fallback failed:', e);
              cleanupFrame();
            }
          }
        }, 2000);
      } else {
        document.body.removeChild(printFrame);
        throw new Error('Failed to create print iframe');
      }
      
    } catch (error) {
      console.error('Error printing document:', error);
      throw new Error(`Failed to print ${documentType}: ${error.message}`);
    }
  }

  // Reset printer settings to default for entity
  async resetToDefault(data: {
    entityId: string;
    entityType: string;
    entityName: string;
    rollback: boolean;
  }): Promise<{ created: number; entity: string }> {
    try {
      const response = await api.post<{ created: number; entity: string }>(
        '/printer-settings/initialize/entity',
        data
      );
      
      if (response && typeof response.created === 'number') {
        return response;
      } else {
        throw new Error('Failed to reset printer settings - invalid response');
      }
    } catch (error: any) {
      console.error('Error resetting printer settings:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to reset printer settings. Please try again.');
    }
  }

  // ERP Standard: Get print queue
  async getPrintQueue(): Promise<PrintJob[]> {
    try {
      const response = await api.get<PrintJob[]>('/printer-settings/queue');
      return response || [];
    } catch (error) {
      console.error('Error getting print queue:', error);
      return [];
    }
  }

  // ERP Standard: Add job to print queue
  async addToPrintQueue(job: Omit<PrintJob, 'id' | 'createdAt'>): Promise<PrintJob> {
    try {
      const response = await api.post<PrintJob>('/printer-settings/queue', job);
      return response;
    } catch (error) {
      console.error('Error adding to print queue:', error);
      throw new Error('Failed to add job to print queue');
    }
  }

  // ERP Standard: Cancel print job
  async cancelPrintJob(jobId: string): Promise<boolean> {
    try {
      await api.delete(`/printer-settings/queue/${jobId}`);
      return true;
    } catch (error) {
      console.error('Error canceling print job:', error);
      return false;
    }
  }

  // ERP Standard: Test printer connection
  async testPrinter(printerName: string): Promise<boolean> {
    try {
      const response = await api.post<{success: boolean}>('/printer-settings/test-printer', { printerName });
      return response?.success || false;
    } catch (error) {
      console.error('Error testing printer:', error);
      return false;
    }
  }

  // ERP Standard: Get printer status
  async getPrinterStatus(printerName: string): Promise<{
    online: boolean;
    status: string;
    inkLevels?: { [color: string]: number };
    paperStatus?: string;
  }> {
    try {
      const response = await api.get<{
        online: boolean;
        status: string;
        inkLevels?: { [color: string]: number };
        paperStatus?: string;
      }>(`/printer-settings/printer-status/${encodeURIComponent(printerName)}`);
      return response || { online: false, status: 'unknown' };
    } catch (error) {
      console.error('Error getting printer status:', error);
      return { online: false, status: 'error' };
    }
  }

  // ERP Standard: Batch print documents
  async batchPrint(documents: Array<{
    documentType: PrinterSetting['documentType'];
    documentData: any;
    printerName: string;
    copies: number;
  }>): Promise<PrintJob[]> {
    try {
      const response = await api.post<PrintJob[]>('/printer-settings/batch-print', { documents });
      return response || [];
    } catch (error) {
      console.error('Error batch printing:', error);
      throw new Error('Failed to batch print documents');
    }
  }

  // ERP Standard: Generate print preview
  generatePrintPreview(
    documentType: PrinterSetting['documentType'],
    documentData: any,
    layout?: PrinterLayout
  ): string {
    const previewLayout = layout || DEFAULT_PRINTER_LAYOUT;
    return this.generateDocumentHTML(previewLayout, documentData, documentType);
  }

  // ERP Standard: Export settings as template
  async exportAsTemplate(settingId: string, templateName: string): Promise<PrintTemplate> {
    try {
      const response = await api.post<PrintTemplate>(`/printer-settings/${settingId}/export-template`, {
        name: templateName
      });
      return response;
    } catch (error) {
      console.error('Error exporting as template:', error);
      throw new Error('Failed to export as template');
    }
  }

  // ERP Standard: Import template
  async importTemplate(template: PrintTemplate): Promise<PrinterSetting> {
    try {
      const response = await api.post<PrinterSetting>('/printer-settings/import-template', template);
      return response;
    } catch (error) {
      console.error('Error importing template:', error);
      throw new Error('Failed to import template');
    }
  }

  // Printer Type Management
  async getPrinterTypes(): Promise<PrinterType[]> {
    try {
      const response = await api.get<PrinterType[]>('/printer-types');
      return response;
    } catch (error) {
      console.error('Error fetching printer types:', error);
      throw new Error('Failed to fetch printer types');
    }
  }

  async getPrinterTypeById(id: string): Promise<PrinterType> {
    try {
      const response = await api.get<PrinterType>(`/printer-types/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching printer type:', error);
      throw new Error('Failed to fetch printer type');
    }
  }

  async createPrinterType(data: CreatePrinterTypeRequest): Promise<PrinterType> {
    try {
      const response = await api.post<PrinterType>('/printer-types', data);
      return response;
    } catch (error) {
      console.error('Error creating printer type:', error);
      throw new Error('Failed to create printer type');
    }
  }

  async updatePrinterType(id: string, data: UpdatePrinterTypeRequest): Promise<PrinterType> {
    try {
      const response = await api.put<PrinterType>(`/printer-types/${id}`, data);
      return response;
    } catch (error) {
      console.error('Error updating printer type:', error);
      throw new Error('Failed to update printer type');
    }
  }

  async deletePrinterType(id: string): Promise<boolean> {
    try {
      const response = await api.delete<boolean>(`/printer-types/${id}`);
      return response;
    } catch (error) {
      console.error('Error deleting printer type:', error);
      throw new Error('Failed to delete printer type');
    }
  }

  async getPrinterTypesByType(type: PrinterType['type']): Promise<PrinterType[]> {
    try {
      const response = await api.get<PrinterType[]>(`/printer-types/type/${type}`);
      return response;
    } catch (error) {
      console.error('Error fetching printer types by type:', error);
      throw new Error('Failed to fetch printer types by type');
    }
  }

  async getPrinterTypesByBrand(brand: string): Promise<PrinterType[]> {
    try {
      const response = await api.get<PrinterType[]>(`/printer-types/brand/${brand}`);
      return response;
    } catch (error) {
      console.error('Error fetching printer types by brand:', error);
      throw new Error('Failed to fetch printer types by brand');
    }
  }

  // Generate Sales Order HTML
  generateSalesOrderHTML(data: any, layout: PrinterLayout): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; background: white;">
        <style>
          @media print {
            @page {
              margin: 15mm;
              size: A4;
            }
            body {
              margin: 0;
              padding: 0;
            }
            .browser-header, .browser-footer {
              display: none !important;
            }
            /* Prevent page breaks inside table rows */
            tr {
              page-break-inside: avoid;
            }
            /* Allow page breaks between sections */
            .page-break {
              page-break-before: always;
            }
            /* Ensure content fits on page */
            .content-wrapper {
              max-width: 100%;
              overflow: hidden;
            }
          }
        </style>
        
        <!-- Header Section -->
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 15px;">
          <h1 style="font-size: 28px; font-weight: bold; margin: 0 0 8px 0; color: #333;">SALES ORDER</h1>
          <h2 style="font-size: 16px; font-weight: normal; margin: 0; color: #666;">${data.soNumber || data.number || 'SO-NUMBER'}</h2>
        </div>
        
        <!-- Order Information Section -->
        <div style="margin-bottom: 25px; padding: 15px; background: #f9f9f9; border-radius: 6px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px;">
            <div style="display: flex; justify-content: space-between; padding: 6px 0;">
              <span style="font-weight: bold; color: #333; min-width: 100px;">Customer:</span>
              <span style="color: #555; word-break: break-word;">${data.customerName || data.entityName || 'N/A'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px 0;">
              <span style="font-weight: bold; color: #333; min-width: 100px;">Order Date:</span>
              <span style="color: #555;">${data.orderDate ? new Date(data.orderDate).toLocaleDateString() : 'N/A'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px 0;">
              <span style="font-weight: bold; color: #333; min-width: 100px;">Delivery Date:</span>
              <span style="color: #555;">${data.deliveryDate ? new Date(data.deliveryDate).toLocaleDateString() : 'N/A'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px 0;">
              <span style="font-weight: bold; color: #333; min-width: 100px;">Status:</span>
              <span style="color: #555; text-transform: capitalize;">${data.status || 'N/A'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 6px 0; grid-column: 1 / -1;">
              <span style="font-weight: bold; color: #333; min-width: 100px;">Delivery Address:</span>
              <span style="color: #555; word-break: break-word; flex: 1; margin-left: 10px;">${data.deliveryAddress || 'N/A'}</span>
            </div>
          </div>
        </div>
        
        <!-- Products Table -->
        <div style="margin-bottom: 30px; overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; border: 1px solid #ddd; font-size: 12px;">
            <thead>
              <tr style="background: #f5f5f5;">
                <th style="border: 1px solid #ddd; padding: 10px 6px; text-align: left; font-weight: bold; color: #333; width: 35%;">Product</th>
                <th style="border: 1px solid #ddd; padding: 10px 6px; text-align: center; font-weight: bold; color: #333; width: 15%;">Quantity</th>
                <th style="border: 1px solid #ddd; padding: 10px 6px; text-align: center; font-weight: bold; color: #333; width: 15%;">Unit</th>
                <th style="border: 1px solid #ddd; padding: 10px 6px; text-align: right; font-weight: bold; color: #333; width: 17.5%;">Unit Price</th>
                <th style="border: 1px solid #ddd; padding: 10px 6px; text-align: right; font-weight: bold; color: #333; width: 17.5%;">Total Price</th>
              </tr>
            </thead>
            <tbody>
              ${(data.items || []).map((item: any, index: number) => `
                <tr style="background: ${index % 2 === 0 ? '#fff' : '#fafafa'};">
                  <td style="border: 1px solid #ddd; padding: 8px 6px; text-align: left; word-break: break-word;">${item.productName || 'N/A'}</td>
                  <td style="border: 1px solid #ddd; padding: 8px 6px; text-align: center;">${item.quantity || '0'}</td>
                  <td style="border: 1px solid #ddd; padding: 8px 6px; text-align: center;">${item.unit || 'N/A'}</td>
                  <td style="border: 1px solid #ddd; padding: 8px 6px; text-align: right;">Rp ${(item.unitPrice || 0).toLocaleString()}</td>
                  <td style="border: 1px solid #ddd; padding: 8px 6px; text-align: right;">Rp ${(item.totalPrice || 0).toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr style="background: #f0f0f0; font-weight: bold;">
                <td colspan="4" style="border: 1px solid #ddd; padding: 10px 6px; text-align: right; color: #333;">Total:</td>
                <td style="border: 1px solid #ddd; padding: 10px 6px; text-align: right; color: #333;">Rp ${(data.total || 0).toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        <!-- Additional Information -->
        ${data.notes ? `
          <div style="margin-bottom: 25px; padding: 15px; background: #f9f9f9; border-radius: 6px;">
            <h3 style="font-size: 14px; font-weight: bold; margin: 0 0 10px 0; color: #333;">Notes:</h3>
            <p style="font-size: 13px; margin: 0; color: #555; word-break: break-word;">${data.notes}</p>
          </div>
        ` : ''}
        
        <!-- Signature Section -->
        <div style="display: flex; justify-content: space-between; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd;">
          <div style="text-align: center; flex: 1; margin-right: 20px;">
            <p style="font-weight: bold; margin-bottom: 30px; color: #333; font-size: 13px;">Prepared By:</p>
            <div style="border-top: 1px solid #333; width: 150px; margin: 0 auto; height: 1px;"></div>
            <p style="margin-top: 8px; font-size: 12px; color: #666;">${data.preparedBy || 'Preparer Name'}</p>
          </div>
          <div style="text-align: center; flex: 1; margin: 0 10px;">
            <p style="font-weight: bold; margin-bottom: 30px; color: #333; font-size: 13px;">Approved By:</p>
            <div style="border-top: 1px solid #333; width: 150px; margin: 0 auto; height: 1px;"></div>
            <p style="margin-top: 8px; font-size: 12px; color: #666;">${data.approvedBy || 'Approver Name'}</p>
          </div>
          <div style="text-align: center; flex: 1; margin-left: 20px;">
            <p style="font-weight: bold; margin-bottom: 30px; color: #333; font-size: 13px;">Customer Signature:</p>
            <div style="border-top: 1px solid #333; width: 150px; margin: 0 auto; height: 1px;"></div>
            <p style="margin-top: 8px; font-size: 12px; color: #666;">Customer Name</p>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee; text-align: center; color: #999; font-size: 11px;">
          <p style="margin: 0;">Generated on ${new Date().toLocaleString()}</p>
          <p style="margin: 5px 0 0 0;">Page 1 of 1</p>
        </div>
      </div>
    `;
  }

  // Generate Delivery Note HTML
  generateDeliveryNoteHTML(data: any, layout: PrinterLayout): string {
    const qrCodeSection = layout.documentSettings.showQRCode && data.qrCode ? `
      <div class="qr-code">
        <p><strong>QR Code for Tracking:</strong></p>
        <div style="font-size: 24px; border: 2px solid #000; padding: 10px; display: inline-block;">
          ${data.qrCode}
        </div>
      </div>
    ` : '';
    
    return `
      <div class="header">
        <h1>DELIVERY NOTE</h1>
        <h2>${data.dnNumber || data.number}</h2>
      </div>
      
      <div class="info-section">
        <div class="info-row">
          <span class="info-label">SO Number:</span>
          <span>${data.soNumber || 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Customer:</span>
          <span>${data.customerName || data.entityName || 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Delivery Date:</span>
          <span>${new Date(data.deliveryDate).toLocaleDateString()}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Driver:</span>
          <span>${data.driverName || 'N/A'} (${data.driverId || 'N/A'})</span>
        </div>
        <div class="info-row">
          <span class="info-label">Vehicle:</span>
          <span>${data.vehicleNumber || 'N/A'}</span>
        </div>
      </div>
      
      ${qrCodeSection}
      
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Ordered Qty</th>
            <th>Delivered Qty</th>
            <th>Unit</th>
            <th>Batch Number</th>
          </tr>
        </thead>
        <tbody>
          ${(data.items || []).map((item: any) => `
            <tr>
              <td>${item.productName || 'N/A'}</td>
              <td>${item.orderedQuantity || item.quantity || '0'}</td>
              <td>${item.deliveredQuantity || '0'}</td>
              <td>${item.unit}</td>
              <td>${item.batchNumber || '-'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="signature-section">
        <div class="signature-box">
          <p>Delivered By:</p>
          <div class="signature-line"></div>
          <p>${data.driverName || 'Driver'}</p>
        </div>
        <div class="signature-box">
          <p>Received By:</p>
          <div class="signature-line"></div>
          <p>Customer Representative</p>
        </div>
      </div>
      
      <div class="footer">
        <p>Scan QR Code: ${data.qrCode || 'N/A'}</p>
        <p>Generated on ${new Date().toLocaleString()}</p>
      </div>
    `;
  }

  // Generate Purchase Request HTML
  generatePurchaseRequestHTML(data: any, layout: PrinterLayout): string {
    return `
      <div class="header">
        <h1>PURCHASE REQUEST</h1>
        <h2>${data.prNumber || data.number}</h2>
      </div>
      
      <div class="info-section">
        <div class="info-row">
          <span class="info-label">Dapur:</span>
          <span>${data.dapurName || data.entityName || 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Request Date:</span>
          <span>${new Date(data.requestDate).toLocaleDateString()}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Required Date:</span>
          <span>${new Date(data.requiredDate).toLocaleDateString()}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Status:</span>
          <span>${data.status}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Priority:</span>
          <span>${data.priority || 'Normal'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Requested By:</span>
          <span>${data.requestedBy || 'N/A'}</span>
        </div>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Quantity</th>
            <th>Unit</th>
            <th>Estimated Price</th>
            <th>Total Price</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          ${(data.items || []).map((item: any) => `
            <tr>
              <td>${item.productName || 'N/A'}</td>
              <td>${item.quantity}</td>
              <td>${item.unit}</td>
              <td>Rp ${item.estimatedPrice?.toLocaleString() || '0'}</td>
              <td>Rp ${item.totalPrice?.toLocaleString() || '0'}</td>
              <td>${item.notes || '-'}</td>
            </tr>
          `).join('')}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="4" style="text-align: right; font-weight: bold;">Total:</td>
            <td style="font-weight: bold;">Rp ${data.total?.toLocaleString() || '0'}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
      
      <div class="signature-section">
        <div class="signature-box">
          <p>Requested By:</p>
          <div class="signature-line"></div>
          <p>${data.requestedBy || 'Requestor'}</p>
        </div>
        <div class="signature-box">
          <p>Approved By:</p>
          <div class="signature-line"></div>
          <p>Manager</p>
        </div>
        <div class="signature-box">
          <p>Procurement:</p>
          <div class="signature-line"></div>
          <p>Procurement Team</p>
        </div>
      </div>
      
      <div class="footer">
        <p>Generated on ${new Date().toLocaleString()}</p>
      </div>
    `;
  }

  // Generate Purchase Order HTML
  generatePurchaseOrderHTML(data: any, layout: PrinterLayout): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; background: white;">
        <style>
          @media print {
            @page {
              margin: 20mm;
              size: A4;
            }
            body {
              margin: 0;
              padding: 0;
            }
            .browser-header, .browser-footer {
              display: none !important;
            }
          }
        </style>
        
        <!-- Header Section -->
        <div style="text-align: center; margin-bottom: 40px; border-bottom: 2px solid #333; padding-bottom: 20px;">
          <h1 style="font-size: 32px; font-weight: bold; margin: 0 0 10px 0; color: #333;">PURCHASE ORDER</h1>
          <h2 style="font-size: 18px; font-weight: normal; margin: 0; color: #666;">${data.poNumber || data.number || 'PO-NUMBER'}</h2>
        </div>
        
        <!-- Order Details Section -->
        <div style="margin-bottom: 30px; padding: 20px; background: #f9f9f9; border-radius: 8px;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
            <div style="display: flex; justify-content: space-between; padding: 8px 0;">
              <span style="font-weight: bold; color: #333;">Supplier:</span>
              <span style="color: #555;">${data.supplierName || 'N/A'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 8px 0;">
              <span style="font-weight: bold; color: #333;">Expected Date:</span>
              <span style="color: #555;">${data.expectedDate ? new Date(data.expectedDate).toLocaleDateString() : 'N/A'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 8px 0;">
              <span style="font-weight: bold; color: #333;">Payment Terms:</span>
              <span style="color: #555;">${data.paymentTerms || 'N/A'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding: 8px 0;">
              <span style="font-weight: bold; color: #333;">Status:</span>
              <span style="color: #555; text-transform: capitalize;">${data.status || 'N/A'}</span>
            </div>
          </div>
        </div>
        
        <!-- Products Table -->
        <div style="margin-bottom: 40px;">
          <table style="width: 100%; border-collapse: collapse; border: 1px solid #ddd; margin-bottom: 20px;">
            <thead>
              <tr style="background: #f5f5f5;">
                <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: left; font-weight: bold; color: #333;">Product</th>
                <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: center; font-weight: bold; color: #333;">Quantity</th>
                <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: center; font-weight: bold; color: #333;">Unit</th>
                <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: right; font-weight: bold; color: #333;">Unit Price</th>
                <th style="border: 1px solid #ddd; padding: 12px 8px; text-align: right; font-weight: bold; color: #333;">Total Price</th>
              </tr>
            </thead>
            <tbody>
              ${(data.items || []).map((item: any, index: number) => `
                <tr style="background: ${index % 2 === 0 ? '#fff' : '#fafafa'};">
                  <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: left;">${item.productName || 'N/A'}</td>
                  <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: center;">${item.quantity || '0'}</td>
                  <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: center;">${item.unit || 'N/A'}</td>
                  <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: right;">Rp ${(item.unitPrice || 0).toLocaleString()}</td>
                  <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: right;">Rp ${(item.totalPrice || 0).toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
            <tfoot>
              <tr style="background: #f0f0f0; font-weight: bold;">
                <td colspan="4" style="border: 1px solid #ddd; padding: 12px 8px; text-align: right; color: #333;">Total:</td>
                <td style="border: 1px solid #ddd; padding: 12px 8px; text-align: right; color: #333;">Rp ${(data.total || 0).toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        <!-- Signature Section -->
        <div style="display: flex; justify-content: space-between; margin-top: 60px; padding-top: 40px; border-top: 1px solid #ddd;">
          <div style="text-align: center; flex: 1; margin-right: 40px;">
            <p style="font-weight: bold; margin-bottom: 40px; color: #333;">Tanda Terima:</p>
            <div style="border-top: 1px solid #333; width: 200px; margin: 0 auto; height: 1px;"></div>
          </div>
          <div style="text-align: center; flex: 1; margin-left: 40px;">
            <p style="font-weight: bold; margin-bottom: 40px; color: #333;">Hormat Kami:</p>
            <div style="border-top: 1px solid #333; width: 200px; margin: 0 auto; height: 1px;"></div>
          </div>
        </div>
        
        <!-- Footer -->
        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #999; font-size: 12px;">
          <p style="margin: 0;">Generated on ${new Date().toLocaleString()}</p>
        </div>
      </div>
    `;
  }

  // Generate Goods Receipt HTML
  generateGoodsReceiptHTML(data: any, layout: PrinterLayout): string {
    return `
      <div class="header">
        <h1>GOODS RECEIPT NOTE</h1>
        <h2>${data.grnNumber || data.number}</h2>
      </div>
      
      <div class="info-section">
        <div class="info-row">
          <span class="info-label">Supplier:</span>
          <span>${data.supplierName || 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Warehouse:</span>
          <span>${data.warehouseName || 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Receipt Date:</span>
          <span>${new Date(data.receiptDate).toLocaleDateString()}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Status:</span>
          <span>${data.status}</span>
        </div>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Ordered</th>
            <th>Received</th>
            <th>Unit</th>
            <th>Condition</th>
          </tr>
        </thead>
        <tbody>
          ${(data.items || []).map((item: any) => `
            <tr>
              <td>${item.productName || 'N/A'}</td>
              <td>${item.orderedQuantity || '0'}</td>
              <td>${item.receivedQuantity || '0'}</td>
              <td>${item.unit}</td>
              <td>${item.condition || '-'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="signature-section">
        <div class="signature-box">
          <p>Received By:</p>
          <div class="signature-line"></div>
        </div>
        <div class="signature-box">
          <p>Checked By:</p>
          <div class="signature-line"></div>
        </div>
      </div>
      
      <div class="footer">
        <p>Generated on ${new Date().toLocaleString()}</p>
      </div>
    `;
  }

  // Generate Invoice HTML
  generateInvoiceHTML(data: any, layout: PrinterLayout): string {
    // Format date to Indonesian format
    const formatDate = (date: any) => {
      if (!date) return '-';
      const d = new Date(date);
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };
    
    // Format current date and time
    const formatCurrentDateTime = () => {
      const now = new Date();
      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      const day = now.getDate();
      const month = months[now.getMonth()];
      const year = now.getFullYear();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      return `${day}/${month}/${year}, ${hours}:${minutes}`;
    };
    
    // Helper to get product name from item
    const getProductName = (item: any) => {
      return item.productName || item.productId || '-';
    };
    
    return `
      <div style="font-family: Arial, sans-serif; max-width: 900px; margin: 0 auto; padding: 24px;">
        <style>
          @media print {
            /* Hide browser-added headers and footers */
            @page {
              margin: 20mm;
              size: A4;
            }
            body {
              margin: 0;
              padding: 0;
            }
            /* Hide any browser-added timestamps and URLs */
            .browser-header, .browser-footer {
              display: none !important;
            }
          }
        </style>
        
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #222; padding-bottom: 8px; margin-bottom: 12px;">
          <div style="flex: 1;">
            <div style="font-size: 40px; font-weight: 500; letter-spacing: 2px; margin-bottom: 0;">INVOICE</div>
          </div>
          <div style="text-align: right; flex: 1;">
            <div style="font-size: 17px; font-weight: bold;">${data.entityName || 'TOKO KOPERASI BIMA SAKTI'}</div>
            <div style="font-size: 13px; margin-top: 8px;">INV.NO#${data.invoiceNumber || data.number || '-'}</div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; margin-bottom: 0;">
          <div style="font-size: 13px;">
            <div style="margin-bottom: 2px;">KEPADA :</div>
            <div style="font-weight: normal;">${data.targetEntityName || data.customerName || '-'}</div>
          </div>
          <div style="text-align: right; font-size: 13px;">
            <div style="margin-bottom: 2px;">DUE DATE :</div>
            <div>${formatDate(data.dueDate || data.invoiceDate)}</div>
          </div>
        </div>
        <div style="font-size: 13px; margin-bottom: 12px;">

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 8px; font-size: 14px; border: 1px solid #000;">
          <thead>
            <tr style="border-bottom: 2px solid #000;">
              <th style="text-align: left; padding: 6px 4px; width: 32px; font-weight: normal; border: 1px solid #000;">Item Description</th>
              <th style="text-align: right; padding: 6px 4px; width: 80px; font-weight: normal; border: 1px solid #000;">Qty</th>
              <th style="text-align: right; padding: 6px 4px; width: 100px; font-weight: normal; border: 1px solid #000;">Unit Price</th>
              <th style="text-align: right; padding: 6px 4px; width: 120px; font-weight: normal; border: 1px solid #000;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${(data.items || []).map((item: any, idx: number) => `
              <tr>
                <td style="padding: 4px 4px; text-align: left; border-bottom: 1px solid #eee; border: 1px solid #000;">${idx + 1}. ${getProductName(item)}</td>
                <td style="padding: 4px 4px; text-align: right; border-bottom: 1px solid #eee; border: 1px solid #000;">${item.quantity} ${item.unit || ''}</td>
                <td style="padding: 4px 4px; text-align: right; border-bottom: 1px solid #eee; border: 1px solid #000;">Rp ${item.unitPrice?.toLocaleString() || '0'}</td>
                <td style="padding: 4px 4px; text-align: right; border-bottom: 1px solid #eee; border: 1px solid #000;">Rp ${item.totalPrice?.toLocaleString() || '0'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="display: flex; justify-content: flex-end;">
          <table style="font-size: 15px; margin-top: 0;">
            <tr>
              <td style="font-weight: bold; padding: 4px 8px 4px 0; text-align: right;">TOTAL :</td>
              <td style="font-weight: bold; padding: 4px 0 4px 8px; text-align: right;">Rp ${data.total?.toLocaleString() || '0'}
            </tr>
          </table>
        </div>

        <div style="margin-top: 18px; margin-bottom: 32px; font-size: 13px;">
          <div style="font-weight: normal; margin-bottom: 2px;">PEMBAYARAN VIA TRANSFER KE</div>
          <div>${data.accountName || 'Muhammad Bimo Satrio'} - ${data.bankAccount || '1939739367'} (${data.bankName || 'BNI'})</div>
        </div>

        <div style="display: flex; justify-content: space-between; margin-top: 48px;">
          <div style="text-align: center; flex: 1;">
            <div style="margin-bottom: 48px;">Tanda Terima</div>
            <div style="border-top: 1px solid #222; width: 180px; margin: 0 auto;">&nbsp;</div>
          </div>
          <div style="text-align: center; flex: 1;">
            <div style="margin-bottom: 48px;">Hormat Kami</div>
            <div style="border-top: 1px solid #222; width: 180px; margin: 0 auto;">&nbsp;</div>
          </div>
        </div>
      </div>
    `;
  }

  // Generate Barcode Label HTML
  generateBarcodeLabelHTML(data: any, layout: PrinterLayout): string {
    return `
      <div style="text-align: center; padding: 10px;">
        <div class="title">${data.name || 'Product'}</div>
        <div style="margin: 10px 0;">
          <div style="font-size: 12px; margin-bottom: 5px;">${data.code || data.barcode || 'N/A'}</div>
          ${layout.documentSettings.showBarcode ? `
            <div class="barcode">
              <div style="font-family: 'Courier New', monospace; font-size: 16px; letter-spacing: 2px;">
                |||${data.barcode || data.code || '123456789'}|||
              </div>
            </div>
          ` : ''}
        </div>
        <div style="font-size: 10px; margin-top: 10px;">
          <div>${data.category || 'Category'}</div>
          <div>${data.unit || 'Unit'}</div>
        </div>
      </div>
    `;
  }

  // Generate QR Label HTML
  generateQRLabelHTML(data: any, layout: PrinterLayout): string {
    return `
      <div style="text-align: center; padding: 10px;">
        <div class="title">${data.name || 'Product'}</div>
        <div style="margin: 10px 0;">
          <div style="font-size: 12px; margin-bottom: 5px;">${data.code || 'N/A'}</div>
          ${layout.documentSettings.showQRCode ? `
            <div class="qr-code">
              <div style="font-family: 'Courier New', monospace; font-size: 14px; border: 1px solid #000; padding: 5px; display: inline-block;">
                ${data.qrCode || data.code || 'QR123456789'}
              </div>
            </div>
          ` : ''}
        </div>
        <div style="font-size: 10px; margin-top: 10px;">
          <div>${data.category || 'Category'}</div>
          <div>${data.unit || 'Unit'}</div>
        </div>
      </div>
    `;
  }

  // Generate Inventory Report HTML
  generateInventoryReportHTML(data: any, layout: PrinterLayout): string {
    return `
      <div class="header">
        <h1>INVENTORY REPORT</h1>
        <h2>${new Date().toLocaleDateString()}</h2>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Stock</th>
            <th>Unit</th>
            <th>Location</th>
          </tr>
        </thead>
        <tbody>
          ${(data.items || []).map((item: any) => `
            <tr>
              <td>${item.productName || 'N/A'}</td>
              <td>${item.category || 'N/A'}</td>
              <td>${item.stock || '0'}</td>
              <td>${item.unit || 'N/A'}</td>
              <td>${item.location || 'N/A'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="footer">
        <p>Generated on ${new Date().toLocaleString()}</p>
      </div>
    `;
  }

  // Generate Sales Report HTML
  generateSalesReportHTML(data: any, layout: PrinterLayout): string {
    return `
      <div class="header">
        <h1>SALES REPORT</h1>
        <h2>${new Date().toLocaleDateString()}</h2>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Period</th>
            <th>Total Sales</th>
            <th>Orders</th>
            <th>Average Order</th>
          </tr>
        </thead>
        <tbody>
          ${(data.items || []).map((item: any) => `
            <tr>
              <td>${item.period || 'N/A'}</td>
              <td>Rp ${item.totalSales?.toLocaleString() || '0'}</td>
              <td>${item.orders || '0'}</td>
              <td>Rp ${item.averageOrder?.toLocaleString() || '0'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="footer">
        <p>Generated on ${new Date().toLocaleString()}</p>
      </div>
    `;
  }

  // Generate General Document HTML
  generateGeneralDocumentHTML(data: any, layout: PrinterLayout): string {
    return `
      <div class="header">
        <h1>${data.title || 'DOCUMENT'}</h1>
        <h2>${data.subtitle || ''}</h2>
      </div>
      
      <div class="info-section">
        ${data.info ? Object.entries(data.info).map(([key, value]) => `
          <div class="info-row">
            <span class="info-label">${key}:</span>
            <span>${value}</span>
          </div>
        `).join('') : ''}
      </div>
      
      ${data.content || ''}
      
      <div class="footer">
        <p>Generated on ${new Date().toLocaleString()}</p>
      </div>
    `;
  }
}

export const printerSettingService = new PrinterSettingService(); 