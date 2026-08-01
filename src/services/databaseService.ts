import { DBEntity, SystemUser, Koperasi, Dapur, Supplier, Sekolah } from '@/lib/entities';
import { Product, InventoryItem, Warehouse, PurchaseRequest, PurchaseOrder, GoodsReceiptNote, SalesOrder, DeliveryNote, StockMovement } from '@/lib/db';

export interface DatabaseSchema {
  users: SystemUser;
  koperasi: Koperasi;
  dapur: Dapur;
  supplier: Supplier;
  sekolah: Sekolah;
  products: Product;
  inventory: InventoryItem;
  warehouses: Warehouse;
  purchaseRequests: PurchaseRequest;
  purchaseOrders: PurchaseOrder;
  goodsReceipts: GoodsReceiptNote;
  salesOrders: SalesOrder;
  deliveryNotes: DeliveryNote;
  stockMovements: StockMovement;
}

class DatabaseService {
  private static instance: DatabaseService;
  private storage: Storage;

  constructor() {
    this.storage = localStorage;
    this.initializeData();
  }

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  private initializeData() {
    if (!this.storage.getItem('koperasi')) {
      this.seedDummyData();
    }
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  private seedDummyData() {
    const currentDate = new Date();
    const currentUser = 'system';

    // Seed Koperasi
    const koperasiData: Koperasi[] = [
      {
        _id: 'koperasi-1',
        code: 'KPR001',
        name: 'Koperasi Makan Bergizi Indonesia',
        address: 'Jl. Sudirman No. 123, Jakarta Pusat',
        phone: '+62-21-1234567',
        email: 'info@koperasi-mbg.id',
        director: 'Budi Santoso',
        description: 'Koperasi untuk program makan bergizi anak sekolah',
        entityId: 'koperasi-1',
        entityType: 'koperasi',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
        isActive: true,
      },
    ];

    // Seed Dapur
    const dapurData: Dapur[] = [
      {
        _id: 'dapur-1',
        code: 'DPR001',
        name: 'Dapur Jakarta Pusat',
        address: 'Jl. Thamrin No. 45, Jakarta Pusat',
        phone: '+62-21-7654321',
        email: 'dapur.jakpus@koperasi-mbg.id',
        koperasiId: 'koperasi-1',
        managerId: 'user-dapur-1',
        capacity: 1000,
        operationalHours: '06:00-18:00',
        entityId: 'dapur-1',
        entityType: 'dapur',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
        isActive: true,
      },
    ];

    // Seed Supplier
    const supplierData: Supplier[] = [
      {
        _id: 'supplier-1',
        code: 'SUP001',
        name: 'PT Beras Sejahtera',
        address: 'Jl. Industri No. 10, Bekasi',
        phone: '+62-21-9876543',
        email: 'info@berassejahtera.com',
        contactPerson: 'Ahmad Rizki',
        paymentTerms: 'Net 30',
        isVerified: true,
        connectedKoperasiIds: ['koperasi-1'],
        entityId: 'supplier-1',
        entityType: 'supplier',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
        isActive: true,
      },
      {
        _id: 'supplier-2',
        code: 'SUP002',
        name: 'PT Sayur Segar',
        address: 'Jl. Pertanian No. 25, Bogor',
        phone: '+62-21-8765432',
        email: 'info@sayursegar.com',
        contactPerson: 'Siti Nurhaliza',
        paymentTerms: 'Net 15',
        isVerified: true,
        connectedKoperasiIds: ['koperasi-1'],
        entityId: 'supplier-2',
        entityType: 'supplier',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
        isActive: true,
      },
    ];

    // Seed Sekolah
    const sekolahData: Sekolah[] = [
      {
        _id: 'sekolah-1',
        code: 'SKL001',
        name: 'SDN Jakarta Pusat 01',
        address: 'Jl. Pendidikan No. 5, Jakarta Pusat',
        phone: '+62-21-1111111',
        email: 'sdn.jakpus01@sekolah.id',
        principalName: 'Dewi Sartika',
        studentCount: 500,
        koperasiId: 'koperasi-1',
        dapurId: 'dapur-1',
        deliverySchedule: [
          { day: 'Monday', time: '10:00' },
          { day: 'Wednesday', time: '10:00' },
          { day: 'Friday', time: '10:00' }
        ],
        entityId: 'sekolah-1',
        entityType: 'sekolah',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
        isActive: true,
      },
    ];

    // Seed Users
    const userData: SystemUser[] = [
      {
        _id: 'user-admin',
        email: 'superadmin@mbg.local',
        password: 'hashed_password',
        name: 'Super Admin',
        role: 'superadmin',
        entityId: 'system',
        entityName: 'System',
        permissions: ['all'],
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      },
      {
        _id: 'user-koperasi-1',
        email: 'koperasi@mbg.local',
        password: 'hashed_password',
        name: 'Admin Koperasi',
        role: 'koperasi',
        entityId: 'koperasi-1',
        entityName: 'Koperasi Makan Bergizi Indonesia',
        permissions: ['purchase', 'inventory', 'sales', 'products', 'entities'],
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      },
      {
        _id: 'user-dapur-1',
        email: 'dapur@mbg.local',
        password: 'hashed_password',
        name: 'Manager Dapur',
        role: 'dapur',
        entityId: 'dapur-1',
        entityName: 'Dapur Jakarta Pusat',
        permissions: ['purchase', 'inventory', 'products'],
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      }
    ];

    // Seed Products
    const productData: Product[] = [
      {
        _id: 'product-1',
        code: 'BERAS001',
        name: 'Beras Premium',
        description: 'Beras kualitas premium untuk makanan bergizi',
        category: 'bahan-baku',
        unit: 'kg',
        alternativeUnits: [{ unit: 'sak', conversion: 25 }],
        barcode: 'BERAS001-BAR',
        qrCode: 'BERAS001-QR',
        minimumStock: 100,
        unitPrice: 15000,
        sellingPrice: 18000,
        supplierIds: ['supplier-1'],
        entityId: 'koperasi-1',
        entityType: 'koperasi',
        entityName: 'Koperasi Makan Bergizi Indonesia',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      },
      {
        _id: 'product-2',
        code: 'SAYUR001',
        name: 'Sayur Kangkung',
        description: 'Sayur kangkung segar',
        category: 'bahan-baku',
        unit: 'kg',
        alternativeUnits: [],
        barcode: 'SAYUR001-BAR',
        qrCode: 'SAYUR001-QR',
        minimumStock: 50,
        unitPrice: 8000,
        sellingPrice: 10000,
        supplierIds: ['supplier-2'],
        entityId: 'koperasi-1',
        entityType: 'koperasi',
        entityName: 'Koperasi Makan Bergizi Indonesia',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      },
      {
        _id: 'product-3',
        code: 'AYAM001',
        name: 'Daging Ayam',
        description: 'Daging ayam segar tanpa tulang',
        category: 'bahan-baku',
        unit: 'kg',
        alternativeUnits: [{ unit: 'gram', conversion: 0.001 }],
        barcode: 'AYAM001-BAR',
        qrCode: 'AYAM001-QR',
        minimumStock: 25,
        unitPrice: 35000,
        sellingPrice: 40000,
        supplierIds: ['supplier-1'],
        entityId: 'koperasi-1',
        entityType: 'koperasi',
        entityName: 'Koperasi Makan Bergizi Indonesia',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      },
      {
        _id: 'product-4',
        code: 'NASI001',
        name: 'Nasi Box Lengkap',
        description: 'Nasi box dengan lauk pauk lengkap',
        category: 'produk-jadi',
        unit: 'porsi',
        alternativeUnits: [],
        barcode: 'NASI001-BAR',
        qrCode: 'NASI001-QR',
        minimumStock: 0,
        unitPrice: 12000,
        sellingPrice: 15000,
        supplierIds: [],
        entityId: 'koperasi-1',
        entityType: 'koperasi',
        entityName: 'Koperasi Makan Bergizi Indonesia',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      }
    ];

    // Seed Warehouses
    const warehouseData: Warehouse[] = [
      {
        _id: 'warehouse-1',
        code: 'WH001',
        name: 'Gudang Utama Koperasi',
        address: 'Jl. Merdeka No. 123, Jakarta',
        type: 'koperasi',
        entityId: 'koperasi-1',
        managerId: 'user-koperasi-1',
        capacity: 10000,
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      },
      {
        _id: 'warehouse-2',
        code: 'WH002',
        name: 'Gudang Dapur Jakarta',
        address: 'Jl. Industri No. 45, Jakarta',
        type: 'dapur',
        entityId: 'dapur-1',
        managerId: 'user-dapur-1',
        capacity: 2000,
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      }
    ];

    // Seed Inventory
    const inventoryData: InventoryItem[] = [
      {
        _id: 'inv-1',
        productId: 'product-1',
        warehouseId: 'warehouse-1',
        quantity: 500,
        reservedQuantity: 0,
        unit: 'kg',
        batchNumber: 'BATCH001',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        cost: 14000,
        location: 'A1-01',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      },
      {
        _id: 'inv-2',
        productId: 'product-2',
        warehouseId: 'warehouse-1',
        quantity: 200,
        reservedQuantity: 50,
        unit: 'kg',
        batchNumber: 'BATCH002',
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        cost: 7500,
        location: 'B1-01',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: currentUser,
        isActive: true
      }
    ];

    // Seed Purchase Requests
    const purchaseRequestData: PurchaseRequest[] = [
      {
        _id: 'pr-1',
        prNumber: 'PR-202412-001',
        dapurId: 'dapur-1',
        requestDate: currentDate,
        requiredDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: 'approved',
        items: [
          {
            productId: 'product-1',
            quantity: 100,
            unit: 'kg',
            notes: 'Untuk produksi minggu depan'
          },
          {
            productId: 'product-3',
            quantity: 50,
            unit: 'kg',
            notes: 'Daging ayam fresh'
          }
        ],
        requestedBy: 'user-dapur-1',
        approvedBy: 'user-koperasi-1',
        approvalDate: currentDate,
        notes: 'Request untuk produksi nasi box',
        entityId: 'dapur-1',
        entityType: 'dapur',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: 'user-dapur-1',
        isActive: true
      }
    ];

    // Seed Purchase Orders
    const purchaseOrderData: PurchaseOrder[] = [
      {
        _id: 'po-1',
        poNumber: 'PO-202412-001',
        supplierId: 'supplier-1',
        orderDate: currentDate,
        expectedDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        status: 'sent',
        items: [
          {
            productId: 'product-1',
            quantity: 100,
            unit: 'kg',
            unitPrice: 15000,
            totalPrice: 1500000,
            receivedQuantity: 0
          },
          {
            productId: 'product-3',
            quantity: 50,
            unit: 'kg',
            unitPrice: 35000,
            totalPrice: 1750000,
            receivedQuantity: 0
          }
        ],
        subtotal: 3250000,
        tax: 325000,
        total: 3575000,
        paymentTerms: 'NET 30',
        deliveryAddress: 'Jl. Merdeka No. 123, Jakarta',
        createdFromPRId: 'pr-1',
        approvedBy: 'user-koperasi-1',
        entityId: 'koperasi-1',
        entityType: 'koperasi',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: 'user-koperasi-1',
        isActive: true
      }
    ];

    // Seed Sales Orders
    const salesOrderData: SalesOrder[] = [
      {
        _id: 'so-1',
        soNumber: 'SO-202412-001',
        sekolahId: 'sekolah-1',
        orderDate: currentDate,
        deliveryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        status: 'confirmed',
        items: [
          {
            productId: 'product-4',
            quantity: 450,
            unit: 'porsi',
            unitPrice: 12000,
            totalPrice: 5400000,
            deliveredQuantity: 0
          }
        ],
        subtotal: 5400000,
        tax: 540000,
        total: 5940000,
        deliveryAddress: 'Jl. Pendidikan No. 15, Jakarta Pusat',
        notes: 'Pengiriman untuk makan siang siswa',
        createdAt: currentDate,
        updatedAt: currentDate,
        createdBy: 'user-koperasi-1',
        isActive: true
      }
    ];

    // Store all data
    this.storage.setItem('koperasi', JSON.stringify(koperasiData));
    this.storage.setItem('dapur', JSON.stringify(dapurData));
    this.storage.setItem('supplier', JSON.stringify(supplierData));
    this.storage.setItem('sekolah', JSON.stringify(sekolahData));
    this.storage.setItem('users', JSON.stringify(userData));
    this.storage.setItem('products', JSON.stringify(productData));
    this.storage.setItem('warehouses', JSON.stringify(warehouseData));
    this.storage.setItem('inventory', JSON.stringify(inventoryData));
    this.storage.setItem('purchaseRequests', JSON.stringify(purchaseRequestData));
    this.storage.setItem('purchaseOrders', JSON.stringify(purchaseOrderData));
    this.storage.setItem('salesOrders', JSON.stringify(salesOrderData));
    
    // Initialize empty arrays for other transaction entities
    this.storage.setItem('goodsReceipts', JSON.stringify([]));
    this.storage.setItem('deliveryNotes', JSON.stringify([]));
    this.storage.setItem('stockMovements', JSON.stringify([]));
  }

  getAll<K extends keyof DatabaseSchema>(table: K): DatabaseSchema[K][] {
    try {
      const data = this.storage.getItem(table);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error getting data from ${table}:`, error);
      return [];
    }
  }

  getById<K extends keyof DatabaseSchema>(table: K, id: string): DatabaseSchema[K] | null {
    try {
      const items = this.getAll(table);
      return items.find((item: any) => item._id === id) || null;
    } catch (error) {
      console.error(`Error getting item by id from ${table}:`, error);
      return null;
    }
  }

  create<K extends keyof DatabaseSchema>(table: K, data: Omit<DatabaseSchema[K], keyof DBEntity>, createdBy: string): DatabaseSchema[K] {
    try {
      const items = this.getAll(table);
      const newItem = {
        ...data,
        _id: this.generateId(),
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy,
        isActive: true
      } as DatabaseSchema[K];

      items.push(newItem);
      this.storage.setItem(table, JSON.stringify(items));
      return newItem;
    } catch (error) {
      console.error(`Error creating item in ${table}:`, error);
      throw error;
    }
  }

  update<K extends keyof DatabaseSchema>(table: K, id: string, data: Partial<DatabaseSchema[K]>): DatabaseSchema[K] | null {
    try {
      const items = this.getAll(table);
      const index = items.findIndex((item: any) => item._id === id);
      
      if (index === -1) return null;

      const updatedItem = {
        ...items[index],
        ...data,
        updatedAt: new Date()
      } as DatabaseSchema[K];

      items[index] = updatedItem;
      this.storage.setItem(table, JSON.stringify(items));
      return updatedItem;
    } catch (error) {
      console.error(`Error updating item in ${table}:`, error);
      return null;
    }
  }

  delete<K extends keyof DatabaseSchema>(table: K, id: string): boolean {
    try {
      const items = this.getAll(table);
      const filteredItems = items.filter((item: any) => item._id !== id);
      
      if (filteredItems.length === items.length) return false;
      
      this.storage.setItem(table, JSON.stringify(filteredItems));
      return true;
    } catch (error) {
      console.error(`Error deleting item from ${table}:`, error);
      return false;
    }
  }

  query<K extends keyof DatabaseSchema>(table: K, predicate: (item: DatabaseSchema[K]) => boolean): DatabaseSchema[K][] {
    try {
      const items = this.getAll(table);
      return items.filter(predicate);
    } catch (error) {
      console.error(`Error querying ${table}:`, error);
      return [];
    }
  }

  // Procurement Flow Methods
  convertPRtoPO(prId: string, supplierId: string): PurchaseOrder | null {
    try {
      const pr = this.getById('purchaseRequests', prId);
      if (!pr || pr.status !== 'approved') return null;

      const poNumber = this.generateNumber('PO');
      
      // Get products to calculate pricing
      const products = this.getAll('products');
      
      const poData = {
        poNumber,
        supplierId,
        orderDate: new Date(),
        expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: 'draft' as const,
        items: pr.items.map(item => {
          // Find product to get pricing
          const product = products.find(p => p._id === item.productId);
          const unitPrice = product?.unitPrice || 0;
          const totalPrice = item.quantity * unitPrice;
          
          return {
            ...item,
            unitPrice,
            totalPrice,
            receivedQuantity: 0
          };
        }),
        subtotal: pr.items.reduce((sum, item) => {
          const product = products.find(p => p._id === item.productId);
          const unitPrice = product?.unitPrice || 0;
          return sum + (item.quantity * unitPrice);
        }, 0),
        tax: 0, // PR doesn't have tax, set to 0
        total: pr.items.reduce((sum, item) => {
          const product = products.find(p => p._id === item.productId);
          const unitPrice = product?.unitPrice || 0;
          return sum + (item.quantity * unitPrice);
        }, 0),
        paymentTerms: 'NET 30',
        deliveryAddress: '',
        createdFromPRId: prId,
        approvedBy: 'current-user',
        entityId: pr.entityId,
        entityType: pr.entityType
      };

      const po = this.create('purchaseOrders', poData, 'current-user');

      this.update('purchaseRequests', prId, { 
        status: 'converted', 
        convertedToPOId: po._id 
      });

      return po;
    } catch (error) {
      console.error('Error converting PR to PO:', error);
      return null;
    }
  }

  // Generate document numbers
  generateNumber(type: string): string {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${type}-${year}${month}-${random}`;
  }

  // Stock Movement Tracking
  createStockMovement(data: Omit<StockMovement, keyof DBEntity>): StockMovement {
    return this.create('stockMovements', data, 'current-user');
  }

  // Update Inventory from GRN
  updateInventoryFromGRN(grnId: string): boolean {
    try {
      const grn = this.getById('goodsReceipts', grnId);
      if (!grn) return false;

      grn.items.forEach(item => {
        if (item.condition === 'good' && item.receivedQuantity > 0) {
          const existingInventory = this.query('inventory', 
            inv => inv.productId === item.productId && inv.warehouseId === grn.warehouseId
          )[0];

          if (existingInventory) {
            this.update('inventory', existingInventory._id!, {
              quantity: existingInventory.quantity + item.receivedQuantity
            });
          } else {
            this.create('inventory', {
              productId: item.productId,
              warehouseId: grn.warehouseId!,
              quantity: item.receivedQuantity,
              reservedQuantity: 0,
              unit: item.unit,
              batchNumber: item.batchNumber,
              expiryDate: item.expiryDate,
              cost: 0,
              location: 'Main Storage'
            }, 'current-user');
          }

          this.createStockMovement({
            productId: item.productId,
            warehouseId: grn.warehouseId!,
            movementType: 'in',
            quantity: item.receivedQuantity,
            unit: item.unit,
            referenceType: 'GRN',
            referenceId: grnId,
            batchNumber: item.batchNumber,
            expiryDate: item.expiryDate,
            notes: `Goods Receipt from GRN ${grn.grnNumber}`
          });
        }
      });

      return true;
    } catch (error) {
      console.error('Error updating inventory from GRN:', error);
      return false;
    }
  }

  // Create SO from internal request (Koperasi to Dapur)
  createInternalSO(items: any[], targetEntityId: string): SalesOrder | null {
    try {
      const soNumber = this.generateNumber('SO');
      
      const soData = {
        soNumber,
        sekolahId: targetEntityId,
        orderDate: new Date(),
        deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        status: 'confirmed' as const,
        items: items.map(item => ({
          ...item,
          unitPrice: 0,
          totalPrice: 0,
          deliveredQuantity: 0
        })),
        subtotal: 0,
        tax: 0,
        total: 0,
        deliveryAddress: '',
        notes: 'Internal transfer to dapur'
      };

      return this.create('salesOrders', soData, 'current-user');
    } catch (error) {
      console.error('Error creating internal SO:', error);
      return null;
    }
  }

  // Create delivery note from SO
  createDeliveryNote(soId: string, deliveredItems: any[]): DeliveryNote | null {
    try {
      const so = this.getById('salesOrders', soId);
      if (!so) return null;

      const dnNumber = this.generateNumber('DN');
      
      const dnData = {
        dnNumber,
        soId,
        sekolahId: so.sekolahId,
        deliveryDate: new Date(),
        driverId: 'driver-1',
        driverName: 'Driver Name',
        vehicleNumber: 'B1234XYZ',
        status: 'in-transit' as const,
        items: deliveredItems,
        qrCode: `QR-${dnNumber}`,
        deliveryAddress: so.deliveryAddress,
        notes: so.notes || ''
      };

      const dn = this.create('deliveryNotes', dnData, 'current-user');

      // Update SO status
      this.update('salesOrders', soId, { status: 'delivered' });

      return dn;
    } catch (error) {
      console.error('Error creating delivery note:', error);
      return null;
    }
  }
}

export default DatabaseService;
