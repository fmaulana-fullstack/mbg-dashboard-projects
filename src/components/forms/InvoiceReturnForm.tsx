import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "../ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Trash2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createSupplierReturn, createCustomerReturn, InvoiceReturn, InvoiceReturnItem } from "@/services/invoiceReturnService";

// Form schema untuk validasi data
const invoiceReturnSchema = z.object({
  originalInvoiceId: z.string().min(1, "ID Invoice asli harus diisi"),
  originalInvoiceNumber: z.string().min(1, "Nomor Invoice asli harus diisi"),
  partnerId: z.string().min(1, "ID partner harus diisi"),
  partnerName: z.string().min(1, "Nama partner harus diisi"),
  reason: z.string().optional(),
  notes: z.string().optional(),
  returnItems: z.array(
    z.object({
      productId: z.string().min(1, "ID produk harus diisi"),
      productName: z.string().min(1, "Nama produk harus diisi"),
      quantity: z.number().positive("Quantity harus lebih dari 0"),
      unit: z.string().min(1, "Unit harus diisi"),
      unitPrice: z.number().nonnegative("Harga harus lebih dari atau sama dengan 0"),
      discount: z.number().nonnegative("Diskon harus lebih dari atau sama dengan 0").default(0),
      tax: z.number().nonnegative("Pajak harus lebih dari atau sama dengan 0").default(0),
      subTotal: z.number().nonnegative("Subtotal harus lebih dari atau sama dengan 0"),
      reason: z.string().optional(),
    })
  ).nonempty("Minimal harus ada 1 item yang diretur"),
});

// Type yang sesuai dengan zod schema
type InvoiceReturnFormValues = z.infer<typeof invoiceReturnSchema>;

// Props untuk komponen
interface InvoiceReturnFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "supplier" | "customer";
  invoice?: any; // Invoice data jika sudah ada (untuk pre-fill)
  onSuccess?: () => void;
}

export default function InvoiceReturnForm({
  open,
  onOpenChange,
  type,
  invoice,
  onSuccess,
}: InvoiceReturnFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Setup form dengan react-hook-form dan zod validation
  const form = useForm<InvoiceReturnFormValues>({
    resolver: zodResolver(invoiceReturnSchema),
    defaultValues: {
      originalInvoiceId: "",
      originalInvoiceNumber: "",
      partnerId: "",
      partnerName: "",
      reason: "",
      notes: "",
      returnItems: [
        {
          productId: "",
          productName: "",
          quantity: 1,
          unit: "",
          unitPrice: 0,
          discount: 0,
          tax: 0,
          subTotal: 0,
          reason: "",
        },
      ],
    },
  });

  // Mengisi form dengan data invoice jika ada
  useEffect(() => {
    if (invoice) {
      // Pre-fill form dengan data invoice yang ada
      form.reset({
        originalInvoiceId: invoice._id || "",
        originalInvoiceNumber: invoice.invoiceNumber || "",
        partnerId: invoice.partnerId || "",
        partnerName: invoice.partnerName || "",
        reason: "",
        notes: "",
        returnItems: invoice.items?.map((item: any) => ({
          productId: item.productId || "",
          productName: item.productName || "",
          quantity: 1, // Default quantity for return is 1
          unit: item.unit || "",
          unitPrice: item.unitPrice || 0,
          discount: 0,
          tax: 0,
          subTotal: item.unitPrice || 0, // Initially set to unitPrice
          reason: "",
        })) || [
          {
            productId: "",
            productName: "",
            quantity: 1,
            unit: "",
            unitPrice: 0,
            discount: 0,
            tax: 0,
            subTotal: 0,
            reason: "",
          },
        ],
      });
    }
  }, [invoice, form]);

  // Handle form submission
  const onSubmit = async (data: InvoiceReturnFormValues) => {
    try {
      setIsSubmitting(true);
      
      // Calculate totals
      const totalAmount = data.returnItems.reduce((sum, item) => sum + item.subTotal, 0);
      const totalTax = data.returnItems.reduce((sum, item) => sum + (item.tax || 0), 0);
      const totalDiscount = data.returnItems.reduce((sum, item) => sum + (item.discount || 0), 0);
      const grandTotal = totalAmount + totalTax - totalDiscount;
      
      // Pastikan returnItems adalah array yang tidak kosong
      if (!data.returnItems || data.returnItems.length === 0) {
        throw new Error("Minimal harus ada 1 item yang diretur");
      }
      
      // Convert form data to proper InvoiceReturnItems format required by the API
      const items: InvoiceReturnItem[] = data.returnItems.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        discount: item.discount || 0,
        tax: item.tax || 0,
        subTotal: item.subTotal,
        reason: item.reason
      }));
      
      const returnData: Omit<InvoiceReturn, "returnType"> = {
        originalInvoiceId: data.originalInvoiceId,
        originalInvoiceNumber: data.originalInvoiceNumber,
        partnerId: data.partnerId,
        partnerName: data.partnerName,
        returnItems: items,
        reason: data.reason,
        notes: data.notes,
        totalAmount,
        totalTax,
        totalDiscount,
        grandTotal
      };

      let result;
      if (type === "supplier") {
        // FK rev - Faktur retur ke supplier
        result = await createSupplierReturn(returnData);
      } else {
        // Credit Note - Retur dari pelanggan
        result = await createCustomerReturn(returnData);
      }

      if (result && result._id) {
        toast({
          title: "Berhasil",
          description: `${type === "supplier" ? "Faktur retur" : "Nota kredit"} berhasil dibuat`,
        });
        
        onOpenChange(false);
        if (onSuccess) onSuccess();
      } else {
        toast({
          title: "Gagal",
          description: `Gagal membuat ${type === "supplier" ? "faktur retur" : "nota kredit"}`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error creating invoice return:", error);
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat membuat retur",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle untuk menambah item baru
  const addItem = () => {
    const items = form.getValues("returnItems");
    // Tambah item baru dan pastikan minimal ada satu item
    const newItems = [
      ...items,
      {
        productId: "",
        productName: "",
        quantity: 1,
        unit: "",
        unitPrice: 0,
        discount: 0,
        tax: 0,
        subTotal: 0,
        reason: "",
      },
    ];
    form.setValue("returnItems", newItems as any);
  };

  // Handle untuk menghapus item
  const removeItem = (index: number) => {
    const items = form.getValues("returnItems");
    if (items.length > 1) {
      const newItems = [...items];
      newItems.splice(index, 1);
      // Gunakan type assertion untuk mengatasi masalah typescript
      form.setValue("returnItems", newItems as any);
    }
  };

  // Update subtotal saat quantity atau unit price berubah
  const updateSubtotal = (index: number) => {
    const items = form.getValues("returnItems");
    const item = items[index];
    
    if (item.quantity && item.unitPrice) {
      const subtotal = item.quantity * item.unitPrice;
      form.setValue(`returnItems.${index}.subTotal`, subtotal);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {type === "supplier"
              ? "Buat Faktur Retur (FK rev)"
              : "Buat Nota Kredit (Credit Note)"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="originalInvoiceNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nomor Invoice</FormLabel>
                    <FormControl>
                      <Input {...field} readOnly={!!invoice} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="partnerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {type === "supplier" ? "Supplier" : "Customer"}
                    </FormLabel>
                    <FormControl>
                      <Input {...field} readOnly={!!invoice} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alasan Retur</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Alasan pengembalian/retur" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Catatan Tambahan</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Catatan tambahan (opsional)" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Item yang Diretur</h3>
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="w-4 h-4 mr-1" /> Tambah Item
                </Button>
              </div>

              {form.watch("returnItems").map((_, index) => (
                <div key={index} className="border p-4 rounded-md space-y-4">
                  <div className="flex justify-between">
                    <h4 className="font-medium">Item #{index + 1}</h4>
                    {form.watch("returnItems").length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`returnItems.${index}.productName`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nama Produk</FormLabel>
                          <FormControl>
                            <Input {...field} readOnly={!!invoice} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`returnItems.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kuantitas</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number" 
                              onChange={e => {
                                field.onChange(parseFloat(e.target.value));
                                setTimeout(() => updateSubtotal(index), 0);
                              }} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name={`returnItems.${index}.unit`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit</FormLabel>
                          <FormControl>
                            <Input {...field} readOnly={!!invoice} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`returnItems.${index}.unitPrice`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Harga Satuan</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number" 
                              onChange={e => {
                                field.onChange(parseFloat(e.target.value));
                                setTimeout(() => updateSubtotal(index), 0);
                              }} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`returnItems.${index}.subTotal`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subtotal</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" readOnly />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name={`returnItems.${index}.reason`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Alasan Retur Item</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Rusak, salah kirim, dll." />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
