import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  Printer, 
  Settings, 
  Copy, 
  Trash2, 
  Star, 
  Download, 
  Plus,
  Eye,
  Edit,
  Save,
  X,
  RotateCcw,
  Monitor,
  FileText,
  Palette,
  Grid3X3,
  Search,
  Filter,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Info,
  Layout
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  printerSettingService,
  PrinterSetting,
  CreatePrinterSettingRequest,
  DOCUMENT_TYPE_LABELS,
  PAPER_SIZE_OPTIONS,
  FONT_FAMILY_OPTIONS,
  COLOR_MODE_OPTIONS,
  DEFAULT_PRINTER_LAYOUT
} from "@/services/printerSettingService";
import { useAuth } from "@/contexts/AuthContext";
import { TemplateBuilder } from "@/components/printer/TemplateBuilder";
import { PrinterTypeManager } from "@/components/printer/PrinterTypeManager";


// Enhanced printer settings with ERP standard features
const PrinterSettingsPage = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [settings, setSettings] = useState<PrinterSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocumentType, setSelectedDocumentType] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingSetting, setEditingSetting] = useState<PrinterSetting | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('settings');
  const [availablePrinters, setAvailablePrinters] = useState<string[]>([]);
  const [printerStatus, setPrinterStatus] = useState<{[key: string]: string}>({});
  const [printerTypes, setPrinterTypes] = useState<any[]>([]);
  const [showTemplateBuilder, setShowTemplateBuilder] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [showPrinterTypeManager, setShowPrinterTypeManager] = useState(false);
  const [formData, setFormData] = useState<CreatePrinterSettingRequest>({
    documentType: 'general',
    layout: { ...DEFAULT_PRINTER_LAYOUT },
    isDefault: false,
    description: ''
  });

  // Load printer settings
  useEffect(() => {
    loadPrinterSettings();
    detectAvailablePrinters();
    loadPrinterTypes();
  }, []);

  const loadPrinterSettings = async () => {
    try {
      setLoading(true);
      const data = await printerSettingService.getPrinterSettings();
      setSettings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading printer settings:', error);
      setSettings([]);
      toast({
        title: "Error",
        description: "Failed to load printer settings",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Detect available printers (simulated for now)
  const detectAvailablePrinters = async () => {
    try {
      // In a real implementation, this would use Web USB API or similar
      const mockPrinters = [
        'Epson L3110',
        'Canon PIXMA MG2570',
        'HP LaserJet Pro M404n',
        'Brother HL-L2350DW',
        'Default Printer'
      ];
      setAvailablePrinters(mockPrinters);
      
      // Simulate printer status
      const status = mockPrinters.reduce((acc, printer) => {
        acc[printer] = Math.random() > 0.3 ? 'online' : 'offline';
        return acc;
      }, {} as {[key: string]: string});
      setPrinterStatus(status);
    } catch (error) {
      console.error('Error detecting printers:', error);
    }
  };

  // Load printer types
  const loadPrinterTypes = async () => {
    try {
      const data = await printerSettingService.getPrinterTypes();
      setPrinterTypes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading printer types:', error);
      setPrinterTypes([]);
    }
  };

  // Filter settings by document type and search term
  const filteredSettings = React.useMemo(() => {
    let filtered = selectedDocumentType === 'all' 
      ? (Array.isArray(settings) ? settings : [])
      : (Array.isArray(settings) ? settings.filter(s => s.documentType === selectedDocumentType) : []);
    
    if (searchTerm) {
      filtered = filtered.filter(s => 
        s.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.layout.printerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        DOCUMENT_TYPE_LABELS[s.documentType].toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered;
  }, [settings, selectedDocumentType, searchTerm]);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSetting) {
        await printerSettingService.updatePrinterSetting(editingSetting._id!, formData);
        toast({
          title: "Success",
          description: "Printer setting updated successfully"
        });
      } else {
        await printerSettingService.createPrinterSetting(formData);
        toast({
          title: "Success",
          description: "Printer setting created successfully"
        });
      }
      
      setShowForm(false);
      setEditingSetting(null);
      setFormData({
        documentType: 'general',
        layout: { ...DEFAULT_PRINTER_LAYOUT },
        isDefault: false,
        description: ''
      });
      loadPrinterSettings();
    } catch (error) {
      console.error('Error saving printer setting:', error);
      toast({
        title: "Error",
        description: "Failed to save printer setting",
        variant: "destructive"
      });
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this printer setting?')) return;
    
    try {
      await printerSettingService.deletePrinterSetting(id);
      toast({
        title: "Success",
        description: "Printer setting deleted successfully"
      });
      loadPrinterSettings();
    } catch (error) {
      console.error('Error deleting printer setting:', error);
      toast({
        title: "Error",
        description: "Failed to delete printer setting",
        variant: "destructive"
      });
    }
  };

  // Handle set default
  const handleSetDefault = async (id: string) => {
    try {
      await printerSettingService.setDefaultPrinterSetting(id);
      toast({
        title: "Success",
        description: "Default printer setting updated"
      });
      loadPrinterSettings();
    } catch (error) {
      console.error('Error setting default:', error);
      toast({
        title: "Error",
        description: "Failed to set default printer setting",
        variant: "destructive"
      });
    }
  };

  // Handle duplicate
  const handleDuplicate = async (setting: PrinterSetting) => {
    try {
      await printerSettingService.duplicatePrinterSetting(setting._id!, {
        newName: `${setting.description || 'Setting'} (Copy)`,
        newDocumentType: setting.documentType
      });
      toast({
        title: "Success",
        description: "Printer setting duplicated successfully"
      });
      loadPrinterSettings();
    } catch (error) {
      console.error('Error duplicating printer setting:', error);
      toast({
        title: "Error",
        description: "Failed to duplicate printer setting",
        variant: "destructive"
      });
    }
  };

  // Handle edit
  const handleEdit = (setting: PrinterSetting) => {
    setEditingSetting(setting);
    setFormData({
      documentType: setting.documentType,
      layout: setting.layout,
      isDefault: setting.isDefault,
      description: setting.description || ''
    });
    setShowForm(true);
  };

  // Handle form reset
  const handleReset = () => {
    setShowForm(false);
    setEditingSetting(null);
    setFormData({
      documentType: 'general',
      layout: { ...DEFAULT_PRINTER_LAYOUT },
      isDefault: false,
      description: ''
    });
  };

  // Reset to default settings
  const handleResetToDefault = async () => {
    try {
      if (!user?.entityId || !user?.entityType || !user?.entityName) {
        toast({
          title: "Error",
          description: "User entity information not found",
          variant: "destructive"
        });
        return;
      }

      const result = await printerSettingService.resetToDefault({
        entityId: user.entityId,
        entityType: user.entityType,
        entityName: user.entityName,
        rollback: true
      });

      toast({
        title: "Success",
        description: `Reset ${result.created} printer settings to default`
      });
      loadPrinterSettings();
    } catch (error) {
      console.error('Error resetting printer settings:', error);
      toast({
        title: "Error",
        description: "Failed to reset printer settings",
        variant: "destructive"
      });
    }
  };

  // Test printer connection
  const testPrinter = async (printerName: string) => {
    try {
      // Simulate printer test
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: "Printer Test",
        description: `Test page sent to ${printerName}`,
      });
    } catch (error) {
      toast({
        title: "Printer Test Failed",
        description: `Failed to send test page to ${printerName}`,
        variant: "destructive"
      });
    }
  };

  // Template Builder Handlers
  const handleOpenTemplateBuilder = () => {
    setShowTemplateBuilder(true);
  };

  const handleCloseTemplateBuilder = () => {
    setShowTemplateBuilder(false);
    setSelectedTemplate(null);
  };

  const handleSaveTemplate = (template: any) => {
    toast({
      title: "Success",
      description: `Template "${template.name}" saved successfully`
    });
    // Here you would typically save the template to your backend
    console.log('Saving template:', template);
  };

  const handlePreviewTemplate = (template: any) => {
    toast({
      title: "Preview",
      description: `Previewing template "${template.name}"`
    });
    // Here you would typically show a preview modal
    console.log('Previewing template:', template);
  };



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Printer Settings</h2>
          <p className="text-muted-foreground">
            Configure printer layouts and manage print settings
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleResetToDefault}
            title="Reset to Default Settings"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset to Default
          </Button>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Setting
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="printers">Printers</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="types">Printer Types</TabsTrigger>
        </TabsList>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          {/* Filter and Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium">Document Type</Label>
                  <Select value={selectedDocumentType} onValueChange={setSelectedDocumentType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by document type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Document Types</SelectItem>
                      {Object.entries(DOCUMENT_TYPE_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search settings..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={loadPrinterSettings}
                    className="w-full"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh
                  </Button>
                </div>

                <div className="flex items-end justify-end gap-4 text-sm text-muted-foreground">
                  <span>Total: {Array.isArray(settings) ? settings.length : 0}</span>
                  <span>Default: {Array.isArray(settings) ? settings.filter(s => s.isDefault).length : 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Settings List */}
          <div className="grid gap-4">
            {loading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">Loading printer settings...</div>
                </CardContent>
              </Card>
            ) : filteredSettings.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    No printer settings found. Create your first setting to get started.
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredSettings.map((setting) => (
                  <Card key={setting._id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">
                                {setting.description || DOCUMENT_TYPE_LABELS[setting.documentType]}
                              </h3>
                              {setting.isDefault && (
                                <Badge variant="secondary" className="text-xs">
                                  <Star className="mr-1 h-3 w-3" />
                                  Default
                                </Badge>
                              )}
                              <Badge variant="outline" className="text-xs">
                                {DOCUMENT_TYPE_LABELS[setting.documentType]}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground mt-1">
                              Printer: {setting.layout.printerName || 'Default'} | 
                              Paper: {setting.layout.paperSize} | 
                              Orientation: {setting.layout.orientation} | 
                              Copies: {setting.layout.copies}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(setting)}
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDuplicate(setting)}
                            title="Duplicate"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          {!setting.isDefault && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSetDefault(setting._id!)}
                              title="Set as Default"
                            >
                              <Star className="h-4 w-4" />
                            </Button>
                          )}
                          {!setting.isDefault && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(setting._id!)}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Printers Tab */}
        <TabsContent value="printers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="h-5 w-5" />
                Available Printers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {availablePrinters.map((printer) => (
                  <div key={printer} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Printer className="h-5 w-5" />
                      <div>
                        <div className="font-medium">{printer}</div>
                        <div className="text-sm text-muted-foreground">
                          Status: {printerStatus[printer] === 'online' ? (
                            <span className="text-green-600 flex items-center gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Online
                            </span>
                          ) : (
                            <span className="text-red-600 flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              Offline
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => testPrinter(printer)}
                        disabled={printerStatus[printer] !== 'online'}
                      >
                        Test Print
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => detectAvailablePrinters()}
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Print Templates
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button onClick={handleOpenTemplateBuilder} className="ml-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center text-muted-foreground py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Create custom print templates with drag & drop builder</p>
                <p className="text-sm">Design document layouts by dragging and dropping elements</p>
                <Button onClick={handleOpenTemplateBuilder} className="mt-4">
                  <Layout className="h-4 w-4 mr-2" />
                  Open Template Builder
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Printer Types Tab */}
        <TabsContent value="types" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Printer Types Management
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button onClick={() => setShowPrinterTypeManager(true)} className="ml-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Manage Printer Types
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center text-muted-foreground py-8">
                <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Manage printer types and their specifications</p>
                <p className="text-sm">Add, edit, and configure different types of printers</p>
                <Button onClick={() => setShowPrinterTypeManager(true)} className="mt-4">
                  <Settings className="h-4 w-4 mr-2" />
                  Open Printer Type Manager
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-7xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {editingSetting ? 'Edit Printer Setting' : 'New Printer Setting'}
              </h2>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Basic</TabsTrigger>
                  <TabsTrigger value="layout">Layout</TabsTrigger>
                  <TabsTrigger value="header-footer">Header/Footer</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-6">
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <Label>Document Type</Label>
                      <Select 
                        value={formData.documentType} 
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          documentType: value as any 
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(DOCUMENT_TYPE_LABELS).map(([key, label]) => (
                            <SelectItem key={key} value={key}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Printer Type</Label>
                      <Select
                        value={formData.layout.printerTypeId || ''}
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, printerTypeId: value }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select printer type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="system" disabled>System Printers</SelectItem>
                          {printerTypes.map((type) => (
                            <SelectItem key={type._id} value={type._id}>
                              {type.brand} {type.model} ({type.type})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Printer Name</Label>
                      <Select
                        value={formData.layout.printerName}
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, printerName: value }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select printer" />
                        </SelectTrigger>
                        <SelectContent>
                          {availablePrinters.map((printer) => (
                            <SelectItem key={printer} value={printer}>
                              {printer}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <Label>Description</Label>
                      <Input
                        value={formData.description}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          description: e.target.value 
                        }))}
                        placeholder="Enter description"
                      />
                    </div>
                    <div>
                      <Label>Copies</Label>
                      <Input
                        type="number"
                        min={1}
                        max={10}
                        value={formData.layout.copies}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, copies: parseInt(e.target.value) }
                        }))}
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowPrinterTypeManager(true)}
                        className="w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Printer Type
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="isDefault"
                      checked={formData.isDefault}
                      onCheckedChange={(checked) => setFormData(prev => ({ 
                        ...prev, 
                        isDefault: checked 
                      }))}
                    />
                    <Label htmlFor="isDefault">Set as default for this document type</Label>
                  </div>
                </TabsContent>

                <TabsContent value="layout" className="space-y-6">
                  <div className="grid grid-cols-3 gap-6">
                    <div>
                      <Label>Paper Size</Label>
                      <Select 
                        value={formData.layout.paperSize} 
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, paperSize: value as any }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PAPER_SIZE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Orientation</Label>
                      <Select 
                        value={formData.layout.orientation} 
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, orientation: value as any }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="portrait">Portrait</SelectItem>
                          <SelectItem value="landscape">Landscape</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Color Mode</Label>
                      <Select 
                        value={formData.layout.colorMode} 
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, colorMode: value as any }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COLOR_MODE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Margins (mm)</Label>
                    <div className="grid grid-cols-4 gap-4 mt-2">
                      <div>
                        <Label className="text-xs">Top</Label>
                        <Input
                          type="number"
                          value={formData.layout.margins.top}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { 
                              ...prev.layout, 
                              margins: { ...prev.layout.margins, top: parseInt(e.target.value) }
                            }
                          }))}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Right</Label>
                        <Input
                          type="number"
                          value={formData.layout.margins.right}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { 
                              ...prev.layout, 
                              margins: { ...prev.layout.margins, right: parseInt(e.target.value) }
                            }
                          }))}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Bottom</Label>
                        <Input
                          type="number"
                          value={formData.layout.margins.bottom}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { 
                              ...prev.layout, 
                              margins: { ...prev.layout.margins, bottom: parseInt(e.target.value) }
                            }
                          }))}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Left</Label>
                        <Input
                          type="number"
                          value={formData.layout.margins.left}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { 
                              ...prev.layout, 
                              margins: { ...prev.layout.margins, left: parseInt(e.target.value) }
                            }
                          }))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <Label>Font Family</Label>
                      <Select 
                        value={formData.layout.font.family} 
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, font: { ...prev.layout.font, family: value } }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FONT_FAMILY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Font Size (pt)</Label>
                      <Input
                        type="number"
                        value={formData.layout.font.size}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, font: { ...prev.layout.font, size: parseInt(e.target.value) } }
                        }))}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="header-footer" className="space-y-4">
                  <div>
                    <Label>Header Settings</Label>
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="headerEnabled"
                          checked={formData.layout.header.enabled}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { ...prev.layout, header: { ...prev.layout.header, enabled: checked } }
                          }))}
                        />
                        <Label htmlFor="headerEnabled">Enable Header</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="showLogo"
                          checked={formData.layout.header.showLogo}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { ...prev.layout, header: { ...prev.layout.header, showLogo: checked } }
                          }))}
                        />
                        <Label htmlFor="showLogo">Show Logo</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="showEntityName"
                          checked={formData.layout.header.showEntityName}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { ...prev.layout, header: { ...prev.layout.header, showEntityName: checked } }
                          }))}
                        />
                        <Label htmlFor="showEntityName">Show Entity Name</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="showDate"
                          checked={formData.layout.header.showDate}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { ...prev.layout, header: { ...prev.layout.header, showDate: checked } }
                          }))}
                        />
                        <Label htmlFor="showDate">Show Date</Label>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Label>Custom Header Text</Label>
                      <Textarea
                        value={formData.layout.header.customText || ''}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, header: { ...prev.layout.header, customText: e.target.value } }
                        }))}
                        placeholder="Enter custom header text"
                        rows={2}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <Label>Footer Settings</Label>
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="footerEnabled"
                          checked={formData.layout.footer.enabled}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { ...prev.layout, footer: { ...prev.layout.footer, enabled: checked } }
                          }))}
                        />
                        <Label htmlFor="footerEnabled">Enable Footer</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="showPageNumber"
                          checked={formData.layout.footer.showPageNumber}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { ...prev.layout, footer: { ...prev.layout.footer, showPageNumber: checked } }
                          }))}
                        />
                        <Label htmlFor="showPageNumber">Show Page Number</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="showTotalPages"
                          checked={formData.layout.footer.showTotalPages}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { ...prev.layout, footer: { ...prev.layout.footer, showTotalPages: checked } }
                          }))}
                        />
                        <Label htmlFor="showTotalPages">Show Total Pages</Label>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Label>Custom Footer Text</Label>
                      <Textarea
                        value={formData.layout.footer.customText || ''}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, footer: { ...prev.layout.footer, customText: e.target.value } }
                        }))}
                        placeholder="Enter custom footer text"
                        rows={2}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="advanced" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>DPI</Label>
                      <Input
                        type="number"
                        value={formData.layout.dpi}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, dpi: parseInt(e.target.value) }
                        }))}
                      />
                    </div>
                    <div>
                      <Label>Color Mode</Label>
                      <Select 
                        value={formData.layout.colorMode} 
                        onValueChange={(value) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { ...prev.layout, colorMode: value as any }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COLOR_MODE_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Document Settings</Label>
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="showBarcode"
                          checked={formData.layout.documentSettings.showBarcode}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { 
                              ...prev.layout, 
                              documentSettings: { ...prev.layout.documentSettings, showBarcode: checked }
                            }
                          }))}
                        />
                        <Label htmlFor="showBarcode">Show Barcode</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="showQRCode"
                          checked={formData.layout.documentSettings.showQRCode}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { 
                              ...prev.layout, 
                              documentSettings: { ...prev.layout.documentSettings, showQRCode: checked }
                            }
                          }))}
                        />
                        <Label htmlFor="showQRCode">Show QR Code</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="tableBorders"
                          checked={formData.layout.documentSettings.tableBorders}
                          onCheckedChange={(checked) => setFormData(prev => ({ 
                            ...prev, 
                            layout: { 
                              ...prev.layout, 
                              documentSettings: { ...prev.layout.documentSettings, tableBorders: checked }
                            }
                          }))}
                        />
                        <Label htmlFor="tableBorders">Table Borders</Label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Barcode Size (px)</Label>
                      <Input
                        type="number"
                        value={formData.layout.documentSettings.barcodeSize}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { 
                            ...prev.layout, 
                            documentSettings: { ...prev.layout.documentSettings, barcodeSize: parseInt(e.target.value) }
                          }
                        }))}
                      />
                    </div>
                    <div>
                      <Label>QR Code Size (px)</Label>
                      <Input
                        type="number"
                        value={formData.layout.documentSettings.qrCodeSize}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { 
                            ...prev.layout, 
                            documentSettings: { ...prev.layout.documentSettings, qrCodeSize: parseInt(e.target.value) }
                          }
                        }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Table Header Background</Label>
                      <Input
                        type="color"
                        value={formData.layout.documentSettings.tableHeaderBg}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { 
                            ...prev.layout, 
                            documentSettings: { ...prev.layout.documentSettings, tableHeaderBg: e.target.value }
                          }
                        }))}
                      />
                    </div>
                    <div>
                      <Label>Alternate Row Color</Label>
                      <Input
                        type="color"
                        value={formData.layout.documentSettings.alternateRowColor}
                        onChange={(e) => setFormData(prev => ({ 
                          ...prev, 
                          layout: { 
                            ...prev.layout, 
                            documentSettings: { ...prev.layout.documentSettings, alternateRowColor: e.target.value }
                          }
                        }))}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <Separator />
              <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="outline" onClick={handleReset} size="lg">
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
                <Button type="submit" size="lg">
                  <Save className="mr-2 h-4 w-4" />
                  {editingSetting ? 'Update' : 'Create'} Setting
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Template Builder Modal */}
      {showTemplateBuilder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-7xl h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-2xl font-bold">Template Builder</h2>
              <Button variant="ghost" size="sm" onClick={handleCloseTemplateBuilder}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-hidden">
              <TemplateBuilder
                onSave={handleSaveTemplate}
                onPreview={handlePreviewTemplate}
                initialTemplate={selectedTemplate}
              />
            </div>
          </div>
        </div>
      )}

      {/* Printer Type Manager Modal */}
      {showPrinterTypeManager && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-6xl h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-2xl font-bold">Printer Type Manager</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowPrinterTypeManager(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-hidden">
              <PrinterTypeManager onClose={() => setShowPrinterTypeManager(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrinterSettingsPage;
