/**
 * Purchase Order Seeder
 *
 * File ini berisi data dummy/sampel untuk Purchase Order
 * yang dapat digunakan sebagai seeder sementara sebelum
 * data aktual tersedia dari backend.
 */

export interface PurchaseOrderSeed {
  _id: string;
  poNumber: string;
  orderDate: string;
  expectedDate: string;
  status:
    | "draft"
    | "approved"
    | "sent"
    | "received_by_koperasi"
    | "received"
    | "completed"
    | "cancelled"
    | "converted_to_invoice"
    | "converted_to_ap";
  items: PurchaseOrderItemSeed[];
  subtotal: number;
  tax: number;
  total: number;
  paymentTerms: string;
  deliveryAddress: string;
  createdFromPRId?: string;
  approvedBy?: string;

  // Entity isolation fields
  entityId: string;
  entityType: string; // 'koperasi' | 'dapur' | 'supplier' | 'sekolah'
  entityName?: string;

  // Target data
  targetEntityId?: string;
  targetEntityType?: string;

  // Supplier data
  supplierId: string;
  supplierName: string;

  // Tracking
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  isActive: boolean;
}

export interface PurchaseOrderItemSeed {
  productId: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  receivedQuantity: number;
}

export const generatePurchaseOrders = (
  count: number = 30
): PurchaseOrderSeed[] => {
  const statuses: PurchaseOrderSeed["status"][] = [
    "draft",
    "approved",
    "sent",
    "received_by_koperasi",
    "received",
    "completed",
    "cancelled",
    "converted_to_invoice",
    "converted_to_ap",
  ];

  const products = [
    { id: "prod-001", name: "Beras Premium", unit: "kg", price: 12000 },
    { id: "prod-002", name: "Minyak Goreng", unit: "liter", price: 16000 },
    { id: "prod-003", name: "Tepung Terigu", unit: "kg", price: 10000 },
    { id: "prod-004", name: "Telur Ayam", unit: "kg", price: 26000 },
    { id: "prod-005", name: "Gula Pasir", unit: "kg", price: 12500 },
  ];

  const entities = [
    { id: "kop-001", name: "Koperasi Sejahtera", type: "KOPERASI" },
    { id: "kop-002", name: "Koperasi Makmur", type: "KOPERASI" },
    { id: "dapur-001", name: "Dapur Sekolah A", type: "DAPUR" },
    { id: "dapur-002", name: "Dapur Sekolah B", type: "DAPUR" },
  ];

  const suppliers = [
    { id: "sup-001", name: "Supplier Sembako Jaya" },
    { id: "sup-002", name: "Distributor Pangan Utama" },
    { id: "sup-003", name: "Pemasok Bahan Pokok" },
  ];

  const result: PurchaseOrderSeed[] = [];

  // Membuat data dari 6 bulan terakhir sampai sekarang
  const endDate = new Date();
  const startDate = new Date();
  startDate.setMonth(endDate.getMonth() - 6);

  for (let i = 0; i < count; i++) {
    // Randomize order date between 6 months ago and now
    const orderDate = new Date(
      startDate.getTime() +
        Math.random() * (endDate.getTime() - startDate.getTime())
    );

    // Expected date is 3-14 days after order date
    const expectedDate = new Date(orderDate);
    expectedDate.setDate(
      orderDate.getDate() + Math.floor(Math.random() * 12) + 3
    );

    // Choose random status, weighted towards completed for older orders
    let status: PurchaseOrderSeed["status"];
    const daysAgo =
      (endDate.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysAgo > 90) {
      // Older than 3 months
      status = Math.random() > 0.1 ? "completed" : "cancelled";
    } else if (daysAgo > 30) {
      // Older than 1 month
      const rand = Math.random();
      if (rand < 0.6) status = "completed";
      else if (rand < 0.8) status = "received";
      else if (rand < 0.9) status = "converted_to_invoice";
      else status = statuses[Math.floor(Math.random() * statuses.length)];
    } else {
      // Recent orders
      status = statuses[Math.floor(Math.random() * statuses.length)];
    }

    // Generate 1-6 random items
    const itemCount = Math.floor(Math.random() * 6) + 1;
    const items: PurchaseOrderItemSeed[] = [];
    let subtotal = 0;

    for (let j = 0; j < itemCount; j++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 50) + 5; // 5-55 units
      const totalPrice = product.price * quantity;
      subtotal += totalPrice;

      items.push({
        productId: product.id,
        quantity: quantity,
        unit: product.unit,
        unitPrice: product.price,
        totalPrice: totalPrice,
        receivedQuantity: [
          "received",
          "completed",
          "converted_to_invoice",
          "converted_to_ap",
        ].includes(status)
          ? quantity
          : Math.floor(Math.random() * quantity),
      });
    }

    // Calculate tax (11%) and total
    const tax = Math.round(subtotal * 0.11);
    const total = subtotal + tax;

    // Pick random entity and supplier
    const entity = entities[Math.floor(Math.random() * entities.length)];
    const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];

    // For DAPUR type, set targetEntityId to a KOPERASI
    let targetEntityId = undefined;
    let targetEntityType = undefined;

    if (entity.type === "DAPUR") {
      const koperasi = entities.find((e) => e.type === "KOPERASI");
      if (koperasi) {
        targetEntityId = koperasi.id;
        targetEntityType = koperasi.type;
      }
    }

    result.push({
      _id: `po-${(i + 1).toString().padStart(3, "0")}`,
      poNumber: `PO/${orderDate.getFullYear()}${(orderDate.getMonth() + 1).toString().padStart(2, "0")}/${(i + 1).toString().padStart(3, "0")}`,
      orderDate: orderDate.toISOString(),
      expectedDate: expectedDate.toISOString(),
      status: status,
      items: items,
      subtotal: subtotal,
      tax: tax,
      total: total,
      paymentTerms: ["30 hari", "14 hari", "7 hari", "COD"][
        Math.floor(Math.random() * 4)
      ],
      deliveryAddress: `Gudang ${entity.name}, Jl. Industri No. ${Math.floor(Math.random() * 100) + 1}`,
      createdFromPRId:
        Math.random() > 0.7
          ? `pr-${(i + 1).toString().padStart(3, "0")}`
          : undefined,
      approvedBy: status !== "draft" ? "admin-system" : undefined,

      entityId: entity.id,
      entityType: entity.type,
      entityName: entity.name,

      targetEntityId: targetEntityId,
      targetEntityType: targetEntityType,

      supplierId: supplier.id,
      supplierName: supplier.name,

      createdAt: new Date(
        orderDate.getTime() - Math.random() * 86400000
      ).toISOString(), // Up to 1 day before order date
      updatedAt: new Date().toISOString(),
      createdBy: "system-seeder",
      isActive: true,
    });
  }

  return result;
};
