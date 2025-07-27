import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DraggableList } from '@/components/ui/draggable-list';
import { TemplateBuilder } from '@/components/printer/TemplateBuilder';
import { useToast } from '@/hooks/use-toast';
import { 
  Printer, 
  FileText, 
  Settings, 
  Star, 
  Edit, 
  Copy, 
  Trash2,
  Plus,
  Layout,
  Eye,
  Save
} from 'lucide-react';

// Mock printer settings data
const mockSettings = [
  {
    id: '1',
    description: 'Invoice Template',
    documentType: 'invoice',
    layout: {
      printerName: 'HP LaserJet Pro',
      paperSize: 'A4',
      orientation: 'portrait',
      copies: 1
    },
    isDefault: true
  },
  {
    id: '2',
    description: 'Receipt Template',
    documentType: 'receipt',
    layout: {
      printerName: 'Epson Thermal',
      paperSize: '80mm',
      orientation: 'portrait',
      copies: 1
    },
    isDefault: false
  },
  {
    id: '3',
    description: 'Report Template',
    documentType: 'report',
    layout: {
      printerName: 'Canon PIXMA',
      paperSize: 'A4',
      orientation: 'landscape',
      copies: 2
    },
    isDefault: false
  }
];

export const DragDropExample: React.FC = () => {
  const { toast } = useToast();
  const [settings, setSettings] = useState(mockSettings);
  const [showTemplateBuilder, setShowTemplateBuilder] = useState(false);

  const handleReorder = (reorderedItems: any[]) => {
    setSettings(reorderedItems);
    toast({
      title: "Settings Reordered",
      description: "Printer settings have been reordered successfully"
    });
  };

  const handleSaveTemplate = (template: any) => {
    toast({
      title: "Template Saved",
      description: `Template "${template.name}" has been saved successfully`
    });
    console.log('Template saved:', template);
  };

  const handlePreviewTemplate = (template: any) => {
    toast({
      title: "Template Preview",
      description: `Previewing template "${template.name}"`
    });
    console.log('Template preview:', template);
  };

  return (
    <div className="space-y-6 p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Drag & Drop Printer Settings Demo</h1>
        <p className="text-muted-foreground">
          Demonstrating drag and drop functionality for printer settings and template builder
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Draggable Settings List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Draggable Printer Settings
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Drag the grip handle to reorder printer settings
            </p>
          </CardHeader>
          <CardContent>
            <DraggableList
              items={settings}
              onReorder={handleReorder}
              renderItem={(item) => (
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{item.description}</h3>
                          {item.isDefault && (
                            <Badge variant="secondary" className="text-xs">
                              <Star className="mr-1 h-3 w-3" />
                              Default
                            </Badge>
                          )}
                          <Badge variant="outline" className="text-xs">
                            {item.documentType}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          Printer: {item.layout.printerName} | 
                          Paper: {item.layout.paperSize} | 
                          Orientation: {item.layout.orientation}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" title="Edit">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" title="Duplicate">
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              itemClassName="cursor-move"
            />
          </CardContent>
        </Card>

        {/* Template Builder Demo */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layout className="h-5 w-5" />
              Template Builder
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Create custom print templates with drag and drop elements
            </p>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Layout className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="mb-4">Design custom print templates with our drag & drop builder</p>
              <div className="space-y-2">
                <Button 
                  onClick={() => setShowTemplateBuilder(true)}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Open Template Builder
                </Button>
                <p className="text-xs text-muted-foreground">
                  Features: Drag & drop elements, real-time preview, custom styling
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Features Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Drag & Drop Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Settings className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <h3 className="font-semibold mb-2">Reorder Settings</h3>
              <p className="text-sm text-muted-foreground">
                Drag and drop to reorder printer settings in the list
              </p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Layout className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <h3 className="font-semibold mb-2">Template Builder</h3>
              <p className="text-sm text-muted-foreground">
                Create custom templates by dragging elements onto the canvas
              </p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Eye className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <h3 className="font-semibold mb-2">Real-time Preview</h3>
              <p className="text-sm text-muted-foreground">
                See changes instantly as you build and customize templates
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Template Builder Modal */}
      {showTemplateBuilder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-7xl h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-2xl font-bold">Template Builder Demo</h2>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setShowTemplateBuilder(false)}>
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button onClick={() => setShowTemplateBuilder(false)}>
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowTemplateBuilder(false)}
                >
                  ✕
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <TemplateBuilder
                onSave={handleSaveTemplate}
                onPreview={handlePreviewTemplate}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 