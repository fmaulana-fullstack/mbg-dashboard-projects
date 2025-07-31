/**
 * Sales Order Seeder
 *
 * File ini berisi data dummy/sampel untuk Sales Order
 * yang dapat digunakan sebagai seeder sementara sebelum
 * data aktual tersedia dari backend.
 */

export interface SalesOrderSeed {
  _id: string;
  soNumber: string;
  orderDate: string;
  deliveryDate: string;
  status:
    | "draft"
    | "approved"
    | "converted_to_invoice"
    | "completed"
    | "cancelled";
  items: SalesOrderItemSeed[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  notes?: string;

  // Entity data
  entityId: string;
  entityType: string;
  entityName: string;

  // Target entity (customer) data
  targetEntityId: string;
  targetEntityType: string;
  targetEntityName: string;

  // Tracking
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  isActive: boolean;
}

export interface SalesOrderItemSeed {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  deliveredQuantity: number;
}

export const generateSalesOrders = (count: number = 30): SalesOrderSeed[] => {
  const statuses: (
    | "draft"
    | "approved"
    | "converted_to_invoice"
    | "completed"
    | "cancelled"
  )[] = ["draft", "approved", "converted_to_invoice", "completed", "cancelled"];

  const products = [
    { id: "prod-001", name: "Beras Premium", unit: "kg", price: 13500 },
    { id: "prod-002", name: "Minyak Goreng", unit: "liter", price: 18000 },
    { id: "prod-003", name: "Tepung Terigu", unit: "kg", price: 12000 },
    { id: "prod-004", name: "Telur Ayam", unit: "kg", price: 28000 },
    { id: "prod-005", name: "Gula Pasir", unit: "kg", price: 14500 },
  ];

  const entities = [
    { id: "kop-001", name: "Koperasi Sejahtera", type: "koperasi" },
    { id: "kop-002", name: "Koperasi Makmur", type: "koperasi" },
  ];

  const customers = [
    { id: "dapur-001", name: "Dapur Sekolah A", type: "dapur" },
    { id: "dapur-002", name: "Dapur Sekolah B", type: "dapur" },
    { id: "dapur-003", name: "Dapur Sekolah C", type: "dapur" },
    { id: "sek-001", name: "Sekolah Dasar Cerdas", type: "sekolah" },
    { id: "sek-002", name: "Sekolah Menengah Pintar", type: "sekolah" },
  ];

  const result: SalesOrderSeed[] = [];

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

    // Delivery date is 3-7 days after order date
    const deliveryDate = new Date(orderDate);
    deliveryDate.setDate(
      orderDate.getDate() + Math.floor(Math.random() * 5) + 3
    );

    // Choose random status, weighted towards completed for older orders
    let status:
      | "draft"
      | "approved"
      | "converted_to_invoice"
      | "completed"
      | "cancelled";
    const daysAgo =
      (endDate.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysAgo > 90) {
      // Older than 3 months
      status = Math.random() > 0.1 ? "completed" : "cancelled";
    } else if (daysAgo > 30) {
      // Older than 1 month
      const rand = Math.random();
      if (rand < 0.7) status = "completed";
      else if (rand < 0.85) status = "converted_to_invoice";
      else status = statuses[Math.floor(Math.random() * statuses.length)];
    } else {
      // Recent orders
      status = statuses[Math.floor(Math.random() * statuses.length)];
    }

    // Generate 1-5 random items
    const itemCount = Math.floor(Math.random() * 5) + 1;
    const items: SalesOrderItemSeed[] = [];
    let subtotal = 0;

    for (let j = 0; j < itemCount; j++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 20) + 1; // 1-20 units
      const totalPrice = product.price * quantity;
      subtotal += totalPrice;

      items.push({
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        unit: product.unit,
        unitPrice: product.price,
        totalPrice: totalPrice,
        deliveredQuantity:
          status === "completed"
            ? quantity
            : Math.floor(Math.random() * quantity),
      });
    }

    // Calculate tax (11%) and total
    const tax = Math.round(subtotal * 0.11);
    const total = subtotal + tax;

    // Pick random entity and customer
    const entity = entities[Math.floor(Math.random() * entities.length)];
    const customer = customers[Math.floor(Math.random() * customers.length)];

    result.push({
      _id: `so-${(i + 1).toString().padStart(3, "0")}`,
      soNumber: `SO/${orderDate.getFullYear()}${(orderDate.getMonth() + 1).toString().padStart(2, "0")}/${(i + 1).toString().padStart(3, "0")}`,
      orderDate: orderDate.toISOString(),
      deliveryDate: deliveryDate.toISOString(),
      status: status,
      items: items,
      subtotal: subtotal,
      tax: tax,
      total: total,
      deliveryAddress: `Alamat ${customer.name}, Jl. Pendidikan No. ${Math.floor(Math.random() * 100) + 1}`,
      notes: Math.random() > 0.7 ? `Catatan untuk pesanan ${i + 1}` : undefined,

      entityId: entity.id,
      entityType: entity.type,
      entityName: entity.name,

      targetEntityId: customer.id,
      targetEntityType: customer.type,
      targetEntityName: customer.name,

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
