import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { DraggableList } from '@/components/ui/draggable-list';
import {
  Printer,
  Settings,
  Copy,
  Trash2,
  Plus,
  Eye,
  Edit,
  Save,
  X,
  Search,
  Filter,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Info,
  Wifi,
  Usb,
  Network,
  Bluetooth,
  Monitor,
  HardDrive,
  Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  printerSettingService,
  PrinterType,
  CreatePrinterTypeRequest,
  PRINTER_TYPE_LABELS,
  CONNECTION_TYPE_LABELS,
  PRINTER_BRANDS,
  RESOLUTION_OPTIONS,
  PAPER_SIZE_OPTIONS
} from '@/services/printerSettingService';

interface PrinterTypeManagerProps {
  onClose?: () => void;
}

export const PrinterTypeManager: React.FC<PrinterTypeManagerProps> = ({ onClose }) => {
  const { toast } = useToast();
  const [printerTypes, setPrinterTypes] = useState<PrinterType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingType, setEditingType] = useState<PrinterType | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('types');
  const [formData, setFormData] = useState<CreatePrinterTypeRequest>({
    name: '',
    brand: '',
    model: '',
    type: 'inkjet',
    connectionType: 'usb',
    supportedPaperSizes: ['A4'],
    maxResolution: '300 DPI',
    colorSupport: false,
    duplexSupport: false,
    description: ''
  });

  // Load printer types
  useEffect(() => {
    loadPrinterTypes();
  }, []);

  const loadPrinterTypes = async () => {
    try {
      setLoading(true);
      const data = await printerSettingService.getPrinterTypes();
      setPrinterTypes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading printer types:', error);
      setPrinterTypes([]);
      toast({
        title: "Error",
        description: "Failed to load printer types",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter printer types
  const filteredTypes = React.useMemo(() => {
    let filtered = printerTypes;
    
    if (selectedType !== 'all') {
      filtered = filtered.filter(type => type.type === selectedType);
    }
    
    if (selectedBrand !== 'all') {
      filtered = filtered.filter(type => type.brand === selectedBrand);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(type => 
        type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        type.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        type.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        type.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered;
  }, [printerTypes, selectedType, selectedBrand, searchTerm]);

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingType) {
        await printerSettingService.updatePrinterType(editingType._id!, formData);
        toast({
          title: "Success",
          description: "Printer type updated successfully"
        });
      } else {
        await printerSettingService.createPrinterType(formData);
        toast({
          title: "Success",
          description: "Printer type created successfully"
        });
      }
      
      setShowForm(false);
      setEditingType(null);
      setFormData({
        name: '',
        brand: '',
        model: '',
        type: 'inkjet',
        connectionType: 'usb',
        supportedPaperSizes: ['A4'],
        maxResolution: '300 DPI',
        colorSupport: false,
        duplexSupport: false,
        description: ''
      });
      loadPrinterTypes();
    } catch (error) {
      console.error('Error saving printer type:', error);
      toast({
        title: "Error",
        description: "Failed to save printer type",
        variant: "destructive"
      });
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this printer type?')) return;
    
    try {
      await printerSettingService.deletePrinterType(id);
      toast({
        title: "Success",
        description: "Printer type deleted successfully"
      });
      loadPrinterTypes();
    } catch (error) {
      console.error('Error deleting printer type:', error);
      toast({
        title: "Error",
        description: "Failed to delete printer type",
        variant: "destructive"
      });
    }
  };

  // Handle edit
  const handleEdit = (type: PrinterType) => {
    setEditingType(type);
    setFormData({
      name: type.name,
      brand: type.brand,
      model: type.model,
      type: type.type,
      connectionType: type.connectionType,
      supportedPaperSizes: type.supportedPaperSizes,
      maxResolution: type.maxResolution,
      colorSupport: type.colorSupport,
      duplexSupport: type.duplexSupport,
      description: type.description || ''
    });
    setShowForm(true);
  };

  // Handle form reset
  const handleReset = () => {
    setShowForm(false);
    setEditingType(null);
    setFormData({
      name: '',
      brand: '',
      model: '',
      type: 'inkjet',
      connectionType: 'usb',
      supportedPaperSizes: ['A4'],
      maxResolution: '300 DPI',
      colorSupport: false,
      duplexSupport: false,
      description: ''
    });
  };

  // Handle reordering
  const handleReorderTypes = (reorderedTypes: PrinterType[]) => {
    setPrinterTypes(reorderedTypes);
    toast({
      title: "Types Reordered",
      description: "Printer types order has been updated"
    });
  };

  // Get connection icon
  const getConnectionIcon = (connectionType: string) => {
    switch (connectionType) {
      case 'usb': return <Usb className="h-4 w-4" />;
      case 'network': return <Network className="h-4 w-4" />;
      case 'wifi': return <Wifi className="h-4 w-4" />;
      case 'bluetooth': return <Bluetooth className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  // Get type icon
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'inkjet': return <Printer className="h-4 w-4" />;
      case 'laser': return <Zap className="h-4 w-4" />;
      case 'thermal': return <HardDrive className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Printer Type Management</h2>
          <p className="text-muted-foreground">
            Manage printer types and their specifications
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadPrinterTypes}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Printer Type
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="types">Printer Types</TabsTrigger>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
        </TabsList>

        {/* Printer Types Tab */}
        <TabsContent value="types" className="space-y-4">
          {/* Filter and Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {Object.entries(PRINTER_TYPE_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by brand" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Brands</SelectItem>
                      {PRINTER_BRANDS.map((brand) => (
                        <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search printer types..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Total: {printerTypes.length}</span>
                  <span>Active: {printerTypes.filter(t => t.isActive).length}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Printer Types List */}
          <div className="grid gap-4">
            {loading ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">Loading printer types...</div>
                </CardContent>
              </Card>
            ) : filteredTypes.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    No printer types found. Create your first printer type to get started.
                  </div>
                </CardContent>
              </Card>
            ) : (
              <DraggableList
                items={filteredTypes.map(type => ({ ...type, id: type._id! }))}
                onReorder={(reorderedItems) => {
                  const reorderedTypes = reorderedItems.map(item => {
                    const { id, ...type } = item;
                    return { ...type, _id: id } as PrinterType;
                  });
                  handleReorderTypes(reorderedTypes);
                }}
                renderItem={(item) => {
                  const type = item as PrinterType & { id: string };
                  return (
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              {getTypeIcon(type.type)}
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold">{type.name}</h3>
                                  <Badge variant="outline" className="text-xs">
                                    {PRINTER_TYPE_LABELS[type.type]}
                                  </Badge>
                                  {!type.isActive && (
                                    <Badge variant="secondary" className="text-xs">
                                      Inactive
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-sm text-muted-foreground mt-1">
                                  {type.brand} {type.model} | {getConnectionIcon(type.connectionType)} {CONNECTION_TYPE_LABELS[type.connectionType]} | 
                                  {type.colorSupport ? ' Color' : ' Mono'} | 
                                  {type.duplexSupport ? ' Duplex' : ' Single-sided'} | 
                                  {type.maxResolution}
                                </div>
                                <div className="text-sm text-muted-foreground mt-1">
                                  Paper: {type.supportedPaperSizes.join(', ')}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(type)}
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(type.id)}
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                }}
                itemClassName="cursor-move"
              />
            )}
          </div>
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="statistics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Printer Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{printerTypes.length}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">By Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(PRINTER_TYPE_LABELS).map(([key, label]) => {
                    const count = printerTypes.filter(t => t.type === key).length;
                    return count > 0 ? (
                      <div key={key} className="flex justify-between text-sm">
                        <span>{label}</span>
                        <span className="font-medium">{count}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">By Connection</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(CONNECTION_TYPE_LABELS).map(([key, label]) => {
                    const count = printerTypes.filter(t => t.connectionType === key).length;
                    return count > 0 ? (
                      <div key={key} className="flex justify-between text-sm">
                        <span>{label}</span>
                        <span className="font-medium">{count}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">
                {editingType ? 'Edit Printer Type' : 'New Printer Type'}
              </h2>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter printer name"
                    required
                  />
                </div>
                <div>
                  <Label>Brand</Label>
                  <Select
                    value={formData.brand}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, brand: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRINTER_BRANDS.map((brand) => (
                        <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Model</Label>
                  <Input
                    value={formData.model}
                    onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                    placeholder="Enter model"
                    required
                  />
                </div>
                <div>
                  <Label>Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PRINTER_TYPE_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Connection Type</Label>
                  <Select
                    value={formData.connectionType}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, connectionType: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(CONNECTION_TYPE_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Max Resolution</Label>
                  <Select
                    value={formData.maxResolution}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, maxResolution: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RESOLUTION_OPTIONS.map((resolution) => (
                        <SelectItem key={resolution} value={resolution}>{resolution}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Supported Paper Sizes</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {PAPER_SIZE_OPTIONS.map((size) => (
                    <div key={size.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={size.value}
                        checked={formData.supportedPaperSizes.includes(size.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData(prev => ({
                              ...prev,
                              supportedPaperSizes: [...prev.supportedPaperSizes, size.value]
                            }));
                          } else {
                            setFormData(prev => ({
                              ...prev,
                              supportedPaperSizes: prev.supportedPaperSizes.filter(s => s !== size.value)
                            }));
                          }
                        }}
                      />
                      <Label htmlFor={size.value} className="text-sm">{size.label}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="colorSupport"
                    checked={formData.colorSupport}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, colorSupport: checked }))}
                  />
                  <Label htmlFor="colorSupport">Color Support</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="duplexSupport"
                    checked={formData.duplexSupport}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, duplexSupport: checked }))}
                  />
                  <Label htmlFor="duplexSupport">Duplex Support</Label>
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter description"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={handleReset}>
                  Cancel
                </Button>
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" />
                  {editingType ? 'Update' : 'Create'} Printer Type
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}; 