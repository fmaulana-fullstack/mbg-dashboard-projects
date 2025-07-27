import { useState, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  printerSettingService,
  PrinterSetting,
  PrinterLayout,
  DOCUMENT_TYPE_LABELS,
  detectPopupBlocker,
} from "@/services/printerSettingService";

export interface UsePrinterSettingsReturn {
  // State
  settings: PrinterSetting[];
  loading: boolean;
  error: string | null;

  // Actions
  loadSettings: (documentType?: string) => Promise<void>;
  getDefaultSetting: (documentType: string) => Promise<PrinterSetting | null>;
  printDocument: (
    documentType: PrinterSetting["documentType"],
    documentData: any,
    layout?: PrinterLayout
  ) => Promise<void>;
  createSetting: (data: any) => Promise<PrinterSetting>;
  updateSetting: (id: string, data: any) => Promise<PrinterSetting>;
  deleteSetting: (id: string) => Promise<void>;
  setDefaultSetting: (id: string) => Promise<void>;
  duplicateSetting: (
    setting: PrinterSetting,
    newName?: string,
    newDocumentType?: PrinterSetting["documentType"]
  ) => Promise<void>;

  // Utilities
  getDocumentTypeLabel: (documentType: string) => string;
  generatePrintPreview: (
    documentType: PrinterSetting["documentType"],
    documentData: any,
    layout?: PrinterLayout
  ) => string;
}

export const usePrinterSettings = (): UsePrinterSettingsReturn => {
  const [settings, setSettings] = useState<PrinterSetting[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Load printer settings
  const loadSettings = useCallback(
    async (documentType?: string) => {
      try {
        setLoading(true);
        setError(null);
        const data =
          await printerSettingService.getPrinterSettings(documentType);
        setSettings(data);
      } catch (err: any) {
        console.error("Error loading printer settings:", err);
        setError(err.message || "Failed to load printer settings");
        toast({
          title: "Error",
          description: err.message || "Failed to load printer settings",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  // Get default setting for document type
  const getDefaultSetting = useCallback(
    async (documentType: string): Promise<PrinterSetting | null> => {
      try {
        return await printerSettingService.getDefaultPrinterSetting(
          documentType
        );
      } catch (err: any) {
        console.error("Error getting default printer setting:", err);
        return null;
      }
    },
    []
  );

  // Print document with settings
  const printDocument = useCallback(
    async (
      documentType: PrinterSetting["documentType"],
      documentData: any,
      layout?: PrinterLayout
    ) => {
      try {
        await printerSettingService.printDocument(
          documentType,
          documentData,
          layout
        );
        toast({
          title: "Success",
          description: "Document sent to printer",
        });
      } catch (err: any) {
        console.error("Error printing document:", err);

        // Check if it's a popup blocker error
        const isPopupBlockerError =
          err.message?.includes("popup blocker") ||
          err.message?.includes("Failed to open print window");

        if (isPopupBlockerError) {
          const popupInfo = detectPopupBlocker();
          const message = popupInfo.blocked
            ? `Popup blocker detected in ${popupInfo.browser}. ${popupInfo.instructions} Alternatively, use the dropdown menu for other printing options.`
            : "Please allow popups for this site and try again. You can also try right-clicking the print button and selecting 'Print'.";

          toast({
            title: "Popup Blocker Detected",
            description: message,
            variant: "destructive",
            duration: 10000,
          });
        } else {
          toast({
            title: "Error",
            description: err.message || "Failed to print document",
            variant: "destructive",
          });
        }
        throw err;
      }
    },
    [toast]
  );

  // Create new setting
  const createSetting = useCallback(
    async (data: any): Promise<PrinterSetting> => {
      try {
        const newSetting =
          await printerSettingService.createPrinterSetting(data);
        await loadSettings(); // Reload settings
        toast({
          title: "Success",
          description: "Printer setting created successfully",
        });
        return newSetting;
      } catch (err: any) {
        toast({
          title: "Error",
          description: err.message || "Failed to create printer setting",
          variant: "destructive",
        });
        throw err;
      }
    },
    [loadSettings, toast]
  );

  // Update setting
  const updateSetting = useCallback(
    async (id: string, data: any): Promise<PrinterSetting> => {
      try {
        const updatedSetting = await printerSettingService.updatePrinterSetting(
          id,
          data
        );
        await loadSettings(); // Reload settings
        toast({
          title: "Success",
          description: "Printer setting updated successfully",
        });
        return updatedSetting;
      } catch (err: any) {
        toast({
          title: "Error",
          description: err.message || "Failed to update printer setting",
          variant: "destructive",
        });
        throw err;
      }
    },
    [loadSettings, toast]
  );

  // Delete setting
  const deleteSetting = useCallback(
    async (id: string): Promise<void> => {
      try {
        await printerSettingService.deletePrinterSetting(id);
        await loadSettings(); // Reload settings
        toast({
          title: "Success",
          description: "Printer setting deleted successfully",
        });
      } catch (err: any) {
        toast({
          title: "Error",
          description: err.message || "Failed to delete printer setting",
          variant: "destructive",
        });
        throw err;
      }
    },
    [loadSettings, toast]
  );

  // Set default setting
  const setDefaultSetting = useCallback(
    async (id: string): Promise<void> => {
      try {
        await printerSettingService.setDefaultPrinterSetting(id);
        await loadSettings(); // Reload settings
        toast({
          title: "Success",
          description: "Default printer setting updated",
        });
      } catch (err: any) {
        toast({
          title: "Error",
          description: err.message || "Failed to set default printer setting",
          variant: "destructive",
        });
        throw err;
      }
    },
    [loadSettings, toast]
  );

  // Duplicate setting
  const duplicateSetting = useCallback(
    async (
      setting: PrinterSetting,
      newName?: string,
      newDocumentType?: PrinterSetting["documentType"]
    ): Promise<void> => {
      try {
        await printerSettingService.duplicatePrinterSetting(setting._id!, {
          newName: newName || `${setting.description || "Setting"} (Copy)`,
          newDocumentType: newDocumentType || setting.documentType,
        });
        await loadSettings(); // Reload settings
        toast({
          title: "Success",
          description: "Printer setting duplicated successfully",
        });
      } catch (err: any) {
        toast({
          title: "Error",
          description: err.message || "Failed to duplicate printer setting",
          variant: "destructive",
        });
        throw err;
      }
    },
    [loadSettings, toast]
  );

  // Get document type label
  const getDocumentTypeLabel = useCallback((documentType: string): string => {
    return (
      DOCUMENT_TYPE_LABELS[documentType as keyof typeof DOCUMENT_TYPE_LABELS] ||
      documentType
    );
  }, []);

  // Generate print preview HTML
  const generatePrintPreview = useCallback(
    (
      documentType: PrinterSetting["documentType"],
      documentData: any,
      layout?: PrinterLayout
    ): string => {
      if (!layout) {
        // Try to find default layout for this document type
        const defaultSetting = settings.find(
          (s) => s.documentType === documentType && s.isDefault
        );
        if (defaultSetting) {
          layout = defaultSetting.layout;
        } else {
          // Use default layout
          layout = {
            printerName: "",
            paperSize: "A4",
            orientation: "portrait",
            copies: 1,
            margins: { top: 10, right: 10, bottom: 10, left: 10, unit: "mm" },
            font: { family: "Arial", size: 12, headerSize: 16, titleSize: 14 },
            header: {
              enabled: true,
              showLogo: true,
              showEntityName: true,
              showDate: true,
            },
            footer: {
              enabled: true,
              showPageNumber: true,
              showTotalPages: true,
            },
            documentSettings: {
              showBarcode: true,
              showQRCode: true,
              barcodeSize: 100,
              qrCodeSize: 120,
              tableBorders: true,
              tableHeaderBg: "#f2f2f2",
              alternateRowColor: "#f9f9f9",
            },
            dpi: 300,
            colorMode: "grayscale",
          };
        }
      }

      return printerSettingService.generateDocumentHTML(
        layout,
        documentData,
        documentType as any
      );
    },
    [settings]
  );

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return {
    // State
    settings,
    loading,
    error,

    // Actions
    loadSettings,
    getDefaultSetting,
    printDocument,
    createSetting,
    updateSetting,
    deleteSetting,
    setDefaultSetting,
    duplicateSetting,

    // Utilities
    getDocumentTypeLabel,
    generatePrintPreview,
  };
};
