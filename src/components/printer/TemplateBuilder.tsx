import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { DraggableList } from "@/components/ui/draggable-list";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  FileText,
  Image,
  Table,
  Type,
  Hash,
  QrCode,
  Calendar,
  User,
  Building,
  Save,
  Eye,
  Copy,
  Trash2,
  Plus,
  Settings,
  Layout,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,

} from "lucide-react";

interface TemplateElement {
  id: string;
  type:
    | "header"
    | "content"
    | "footer"
    | "table"
    | "barcode"
    | "qrcode"
    | "image"
    | "text"
    | "field";
  label: string;
  icon: React.ReactNode;
  properties: {
    text?: string;
    field?: string;
    fontSize?: number;
    fontWeight?: "normal" | "bold";
    fontStyle?: "normal" | "italic";
    textAlign?: "left" | "center" | "right";
    color?: string;
    width?: number;
    height?: number;
    showBorder?: boolean;
    borderColor?: string;
    backgroundColor?: string;
    padding?: number;
    margin?: number;
  };
  position: {
    x: number;
    y: number;
  };
}

interface TemplateBuilderProps {
  onSave?: (template: any) => void;
  onPreview?: (template: any) => void;
  initialTemplate?: any;
}

const ELEMENT_TYPES: Array<{
  type: TemplateElement["type"];
  label: string;
  icon: React.ReactNode;
  defaultProperties: TemplateElement["properties"];
}> = [
  {
    type: "header",
    label: "Header",
    icon: <FileText className="h-4 w-4" />,
    defaultProperties: {
      text: "Document Header",
      fontSize: 18,
      fontWeight: "bold" as const,
      textAlign: "center" as const,
      color: "#000000",
      padding: 10,
      margin: 5,
    },
  },
  {
    type: "text",
    label: "Text",
    icon: <Type className="h-4 w-4" />,
    defaultProperties: {
      text: "Sample Text",
      fontSize: 12,
      fontWeight: "normal" as const,
      textAlign: "left" as const,
      color: "#000000",
      padding: 5,
      margin: 2,
    },
  },
  {
    type: "field",
    label: "Field",
    icon: <Hash className="h-4 w-4" />,
    defaultProperties: {
      field: "documentNumber",
      fontSize: 12,
      fontWeight: "normal" as const,
      textAlign: "left" as const,
      color: "#000000",
      padding: 5,
      margin: 2,
    },
  },
  {
    type: "table",
    label: "Table",
    icon: <Table className="h-4 w-4" />,
    defaultProperties: {
      fontSize: 10,
      fontWeight: "normal" as const,
      textAlign: "left" as const,
      color: "#000000",
      showBorder: true,
      borderColor: "#000000",
      backgroundColor: "#f9f9f9",
      padding: 5,
      margin: 5,
    },
  },
  {
    type: "barcode",
    label: "Barcode",
    icon: <Hash className="h-4 w-4" />,
    defaultProperties: {
      field: "barcode",
      width: 100,
      height: 50,
      showBorder: false,
      padding: 5,
      margin: 5,
    },
  },
  {
    type: "qrcode",
    label: "QR Code",
    icon: <QrCode className="h-4 w-4" />,
    defaultProperties: {
      field: "qrCode",
      width: 80,
      height: 80,
      showBorder: false,
      padding: 5,
      margin: 5,
    },
  },
  {
    type: "image",
    label: "Image",
    icon: <Image className="h-4 w-4" />,
    defaultProperties: {
      width: 100,
      height: 60,
      showBorder: false,
      padding: 5,
      margin: 5,
    },
  },
];

const FIELD_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "documentNumber", label: "Document Number" },
  { value: "documentDate", label: "Document Date" },
  { value: "entityName", label: "Entity Name" },
  { value: "customerName", label: "Customer Name" },
  { value: "supplierName", label: "Supplier Name" },
  { value: "totalAmount", label: "Total Amount" },
  { value: "items", label: "Items List" },
  { value: "barcode", label: "Barcode" },
  { value: "qrCode", label: "QR Code" },
  { value: "logo", label: "Company Logo" },
  { value: "signature", label: "Signature" },
  { value: "pageNumber", label: "Page Number" },
  { value: "totalPages", label: "Total Pages" },
];

export const TemplateBuilder: React.FC<TemplateBuilderProps> = ({
  onSave,
  onPreview,
  initialTemplate,
}) => {
  const [elements, setElements] = useState<TemplateElement[]>(
    initialTemplate?.elements || []
  );
  const [selectedElement, setSelectedElement] =
    useState<TemplateElement | null>(null);
  const [templateName, setTemplateName] = useState(
    initialTemplate?.name || "New Template"
  );
  const [draggedElement, setDraggedElement] = useState<TemplateElement | null>(
    null
  );

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // DnD handlers
  const handleDragStart = (event: DragStartEvent) => {
    const element = elements.find((el) => el.id === event.active.id);
    if (element) setDraggedElement(element);
  };
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = elements.findIndex(
        (element) => element.id === active.id
      );
      const newIndex = elements.findIndex((element) => element.id === over?.id);
      setElements(arrayMove(elements, oldIndex, newIndex));
    }
    setDraggedElement(null);
  };

  // Element CRUD
  const addElement = (elementType: string) => {
    const elementConfig = ELEMENT_TYPES.find(
      (type) => type.type === elementType
    );
    if (!elementConfig) return;
    const newElement: TemplateElement = {
      id: `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: elementConfig.type,
      label: elementConfig.label,
      icon: elementConfig.icon,
      properties: { ...elementConfig.defaultProperties },
      position: { x: 0, y: elements.length * 60 },
    };
    setElements((prev) => [...prev, newElement]);
    setSelectedElement(newElement);
  };
  const updateElement = (id: string, updates: Partial<TemplateElement>) => {
    setElements((prev) =>
      prev.map((element) =>
        element.id === id ? { ...element, ...updates } : element
      )
    );
    if (selectedElement?.id === id)
      setSelectedElement({ ...selectedElement, ...updates });
  };
  const deleteElement = (id: string) => {
    setElements((prev) => prev.filter((element) => element.id !== id));
    if (selectedElement?.id === id) setSelectedElement(null);
  };
  const duplicateElement = (element: TemplateElement) => {
    const newElement: TemplateElement = {
      ...element,
      id: `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      label: `${element.label} (Copy)`,
      position: { x: element.position.x + 20, y: element.position.y + 20 },
    };
    setElements((prev) => [...prev, newElement]);
  };

  // Save/Preview
  const handleSave = () => {
    const template = {
      name: templateName,
      elements,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onSave?.(template);
  };
  const handlePreview = () => {
    const template = {
      name: templateName,
      elements,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    onPreview?.(template);
  };

  // Render element preview (shared for canvas and draggable)
  const renderElementPreview = (element: TemplateElement) => {
    const style: React.CSSProperties = {
      fontSize: element.properties.fontSize,
      fontWeight: element.properties.fontWeight,
      fontStyle: element.properties.fontStyle,
      textAlign: element.properties.textAlign,
      color: element.properties.color,
      backgroundColor: element.properties.backgroundColor,
      border: element.properties.showBorder
        ? `1px solid ${element.properties.borderColor}`
        : "none",
      padding: `${element.properties.padding}px`,
      margin: `${element.properties.margin}px`,
      width: element.properties.width
        ? `${element.properties.width}px`
        : "auto",
      height: element.properties.height
        ? `${element.properties.height}px`
        : "auto",
    };
    switch (element.type) {
      case "header":
        return <div style={style}>{element.properties.text}</div>;
      case "text":
        return <div style={style}>{element.properties.text}</div>;
      case "field":
        return <div style={style}>[{element.properties.field}]</div>;
      case "table":
        return (
          <div style={style}>
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border p-2">Item</th>
                  <th className="border p-2">Qty</th>
                  <th className="border p-2">Price</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border p-2">Sample Item</td>
                  <td className="border p-2">1</td>
                  <td className="border p-2">$10.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      case "barcode":
        return (
          <div
            style={style}
            className="bg-gray-200 flex items-center justify-center"
          >
            <Hash className="h-6 w-6" />
            <span className="ml-2">Barcode</span>
          </div>
        );
      case "qrcode":
        return (
          <div
            style={style}
            className="bg-gray-200 flex items-center justify-center"
          >
            <QrCode className="h-6 w-6" />
            <span className="ml-2">QR Code</span>
          </div>
        );
      case "image":
        return (
          <div
            style={style}
            className="bg-gray-200 flex items-center justify-center"
          >
            <Image className="h-6 w-6" />
            <span className="ml-2">Image</span>
          </div>
        );
      default:
        return <div style={style}>{element.label}</div>;
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Input
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            placeholder="Template Name"
            className="w-64"
          />
          <Badge variant="secondary">{elements.length} elements</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handlePreview}>
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Template
          </Button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Left Sidebar - Elements Library */}
        <div className="w-64 border-r bg-gray-50 p-4">
          <h3 className="font-semibold mb-4">Elements</h3>
          <div className="space-y-2">
            {ELEMENT_TYPES.map((elementType) => (
              <Button
                key={elementType.type}
                variant="outline"
                className="w-full justify-start"
                onClick={() => addElement(elementType.type)}
              >
                {elementType.icon}
                <span className="ml-2">{elementType.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Center - Canvas */}
        <div className="flex-1 p-4">
          <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg min-h-[600px] p-4">
            {elements.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Layout className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Drag elements here to build your template</p>
                  <p className="text-sm">
                    Click on elements in the left sidebar to add them
                  </p>
                </div>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={elements.map((el) => el.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {elements.map((element) => (
                      <DraggableElement
                        key={element.id}
                        element={element}
                        isSelected={selectedElement?.id === element.id}
                        onSelect={() => setSelectedElement(element)}
                        onUpdate={(updates) =>
                          updateElement(element.id, updates)
                        }
                        onDelete={() => deleteElement(element.id)}
                        onDuplicate={() => duplicateElement(element)}
                      />
                    ))}
                  </div>
                </SortableContext>
                <DragOverlay>
                  {draggedElement ? (
                    <div className="bg-white border rounded-lg p-2 shadow-lg">
                      {renderElementPreview(draggedElement)}
                    </div>
                  ) : null}
                </DragOverlay>
              </DndContext>
            )}
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 border-l bg-gray-50 p-4">
          <h3 className="font-semibold mb-4">Properties</h3>
          {selectedElement ? (
            <ElementProperties
              element={selectedElement}
              onUpdate={(updates) => updateElement(selectedElement.id, updates)}
            />
          ) : (
            <div className="text-center text-gray-500 py-8">
              <Settings className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Select an element to edit its properties</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Draggable Element Component
const DraggableElement: React.FC<{
  element: TemplateElement;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<TemplateElement>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}> = ({ element, isSelected, onSelect, onUpdate, onDelete, onDuplicate }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: element.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`border rounded-lg p-3 bg-white cursor-pointer transition-all ${
        isSelected ? "ring-2 ring-blue-500" : "hover:shadow-md"
      } ${isDragging ? "shadow-lg" : ""}`}
      onClick={onSelect}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            {...attributes}
            {...listeners}
            className="p-1 hover:bg-gray-100 rounded cursor-grab active:cursor-grabbing"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4 text-gray-400" />
          </button>
          <div className="flex items-center gap-2">
            {element.icon}
            <span className="font-medium">{element.label}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
          >
            <Copy className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      <div className="mt-2">{renderElementPreview(element)}</div>
    </div>
  );
};

// Element Properties Component
const ElementProperties: React.FC<{
  element: TemplateElement;
  onUpdate: (updates: Partial<TemplateElement>) => void;
}> = ({ element, onUpdate }) => {
  const updateProperty = (key: string, value: any) => {
    onUpdate({
      properties: {
        ...element.properties,
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Element Type</Label>
        <div className="flex items-center gap-2 mt-1 p-2 bg-white rounded border">
          {element.icon}
          <span className="font-medium">{element.label}</span>
        </div>
      </div>

      {(element.type === "text" || element.type === "header") && (
        <div>
          <Label>Text Content</Label>
          <Textarea
            value={element.properties.text || ""}
            onChange={(e) => updateProperty("text", e.target.value)}
            placeholder="Enter text content"
            rows={3}
          />
        </div>
      )}

      {element.type === "field" && (
        <div>
          <Label>Field</Label>
          <Select
            value={element.properties.field || ""}
            onValueChange={(value) => updateProperty("field", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select field" />
            </SelectTrigger>
            <SelectContent>
              {FIELD_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label>Font Size</Label>
          <Input
            type="number"
            value={element.properties.fontSize || 12}
            onChange={(e) =>
              updateProperty("fontSize", parseInt(e.target.value))
            }
            min={8}
            max={72}
          />
        </div>
        <div>
          <Label>Color</Label>
          <Input
            type="color"
            value={element.properties.color || "#000000"}
            onChange={(e) => updateProperty("color", e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label>Text Alignment</Label>
        <div className="flex gap-1 mt-1">
          <Button
            variant={
              element.properties.textAlign === "left" ? "default" : "outline"
            }
            size="sm"
            onClick={() => updateProperty("textAlign", "left")}
          >
            <AlignLeft className="h-4 w-4" />
          </Button>
          <Button
            variant={
              element.properties.textAlign === "center" ? "default" : "outline"
            }
            size="sm"
            onClick={() => updateProperty("textAlign", "center")}
          >
            <AlignCenter className="h-4 w-4" />
          </Button>
          <Button
            variant={
              element.properties.textAlign === "right" ? "default" : "outline"
            }
            size="sm"
            onClick={() => updateProperty("textAlign", "right")}
          >
            <AlignRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div>
        <Label>Font Weight</Label>
        <div className="flex gap-1 mt-1">
          <Button
            variant={
              element.properties.fontWeight === "normal" ? "default" : "outline"
            }
            size="sm"
            onClick={() => updateProperty("fontWeight", "normal")}
          >
            Normal
          </Button>
          <Button
            variant={
              element.properties.fontWeight === "bold" ? "default" : "outline"
            }
            size="sm"
            onClick={() => updateProperty("fontWeight", "bold")}
          >
            <Bold className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {(element.type === "barcode" ||
        element.type === "qrcode" ||
        element.type === "image") && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label>Width</Label>
            <Input
              type="number"
              value={element.properties.width || 100}
              onChange={(e) =>
                updateProperty("width", parseInt(e.target.value))
              }
              min={20}
              max={500}
            />
          </div>
          <div>
            <Label>Height</Label>
            <Input
              type="number"
              value={element.properties.height || 50}
              onChange={(e) =>
                updateProperty("height", parseInt(e.target.value))
              }
              min={20}
              max={500}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label>Padding</Label>
          <Input
            type="number"
            value={element.properties.padding || 5}
            onChange={(e) =>
              updateProperty("padding", parseInt(e.target.value))
            }
            min={0}
            max={50}
          />
        </div>
        <div>
          <Label>Margin</Label>
          <Input
            type="number"
            value={element.properties.margin || 2}
            onChange={(e) => updateProperty("margin", parseInt(e.target.value))}
            min={0}
            max={50}
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Label>Show Border</Label>
        <Switch
          checked={element.properties.showBorder || false}
          onCheckedChange={(checked) => updateProperty("showBorder", checked)}
        />
      </div>

      {element.properties.showBorder && (
        <div>
          <Label>Border Color</Label>
          <Input
            type="color"
            value={element.properties.borderColor || "#000000"}
            onChange={(e) => updateProperty("borderColor", e.target.value)}
          />
        </div>
      )}
    </div>
  );
};

const renderElementPreview = (element: TemplateElement) => {
  const style = {
    fontSize: element.properties.fontSize,
    fontWeight: element.properties.fontWeight,
    fontStyle: element.properties.fontStyle,
    textAlign: element.properties.textAlign,
    color: element.properties.color,
    backgroundColor: element.properties.backgroundColor,
    border: element.properties.showBorder
      ? `1px solid ${element.properties.borderColor}`
      : "none",
    padding: `${element.properties.padding}px`,
    margin: `${element.properties.margin}px`,
    width: element.properties.width ? `${element.properties.width}px` : "auto",
    height: element.properties.height
      ? `${element.properties.height}px`
      : "auto",
  };

  switch (element.type) {
    case "header":
      return <div style={style}>{element.properties.text}</div>;
    case "text":
      return <div style={style}>{element.properties.text}</div>;
    case "field":
      return <div style={style}>[{element.properties.field}]</div>;
    case "table":
      return (
        <div style={style}>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="border p-2">Item</th>
                <th className="border p-2">Qty</th>
                <th className="border p-2">Price</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border p-2">Sample Item</td>
                <td className="border p-2">1</td>
                <td className="border p-2">$10.00</td>
              </tr>
            </tbody>
          </table>
        </div>
      );
    case "barcode":
      return (
        <div
          style={style}
          className="bg-gray-200 flex items-center justify-center"
        >
          <Hash className="h-6 w-6" />
          <span className="ml-2">Barcode</span>
        </div>
      );
    case "qrcode":
      return (
        <div
          style={style}
          className="bg-gray-200 flex items-center justify-center"
        >
          <QrCode className="h-6 w-6" />
          <span className="ml-2">QR Code</span>
        </div>
      );
    case "image":
      return (
        <div
          style={style}
          className="bg-gray-200 flex items-center justify-center"
        >
          <Image className="h-6 w-6" />
          <span className="ml-2">Image</span>
        </div>
      );
    default:
      return <div style={style}>{element.label}</div>;
  }
};
