# Customer Order Module Implementation

## Overview

The Customer Management module has been completely redesigned to focus on school meal orders with the specific fields requested by the user:

- **Nama Sekolah** (School Name)
- **Jumlah Porsi** (Number of Portions)
- **Nilai Porsi** (Portion Value - 8.000 / 10.000)
- **Total** (Total = Jumlah × Nilai)

## Changes Made

### 1. Backend Implementation

#### New Model: `customerOrder.model.js`
- Created new MongoDB schema for customer orders
- Includes fields for sekolah (school) information
- Supports portion-based ordering with jumlah porsi and nilai porsi
- Maintains entity isolation for security

#### New Controller: `customerOrder.controller.js`
- Full CRUD operations for customer orders
- Automatic order number generation (CO-YYYYMM-XXX format)
- Entity-based access control
- Automatic total calculation

#### New Routes: `customerOrder.routes.js`
- RESTful API endpoints for customer orders
- Integrated with authentication and entity isolation middleware

### 2. Frontend Implementation

#### New Service: `customerOrderService.ts`
- TypeScript interfaces for type safety
- API functions for CRUD operations
- Consistent error handling

#### New Component: `CustomerOrderModule.tsx`
- Complete replacement of SalesModule for customer orders
- Displays the requested fields in table format
- Form for creating/editing orders with portion calculations
- Detail view showing all order information

### 3. Data Structure

#### Customer Order Fields
```typescript
interface CustomerOrder {
  orderNumber: string;        // CO-202412-001
  sekolahId: string;          // School ID
  sekolahName: string;        // School Name
  orderDate: string;          // Order date
  deliveryDate: string;       // Delivery date
  status: 'draft' | 'confirmed' | 'completed' | 'cancelled';
  items: CustomerOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  notes?: string;
}
```

#### Order Item Fields
```typescript
interface CustomerOrderItem {
  productId: string;
  productName: string;
  jumlahPorsi: number;        // Number of portions
  nilaiPorsi: number;         // Price per portion (8.000 / 10.000)
  total: number;              // Total (jumlah × nilai)
  unit: string;
  notes?: string;
}
```

### 4. Table Display

The main table now shows:
1. **Order Number** - Unique identifier
2. **Nama Sekolah** - School name
3. **Order Date** - When the order was placed
4. **Delivery Date** - When delivery is scheduled
5. **Total Amount** - Total order value in Rupiah
6. **Status** - Current order status
7. **Created** - Creation date
8. **Actions** - Edit, delete, print, etc.

### 5. Detail View

The detail dialog shows:
- **Basic Information**: Order number, school name, dates, delivery address
- **Status & Amounts**: Current status, subtotal, tax, total
- **Items Table**: 
  - Product name
  - Jumlah Porsi (number of portions)
  - Nilai Porsi (price per portion)
  - Total (calculated total)
  - Unit

### 6. Form Features

#### Create/Edit Form
- School selection dropdown
- Delivery address input
- Order and delivery date pickers
- Dynamic item management with:
  - Product selection
  - Jumlah porsi input
  - Nilai porsi input (auto-calculated from product price)
  - Automatic total calculation
- Tax percentage setting
- Notes field

#### Automatic Calculations
- Item total = jumlah porsi × nilai porsi
- Order subtotal = sum of all item totals
- Tax amount = subtotal × tax percentage
- Order total = subtotal + tax

### 7. Integration

#### Module Configuration
- Updated `modules.ts` to reflect new customer management focus
- Changed permissions to focus on school meal orders
- Updated route configuration

#### App Routing
- Updated `App.tsx` to use new CustomerOrderModule
- Maintains same `/sales` route for backward compatibility

### 8. Features

#### Core Functionality
- ✅ Create customer orders with portion-based items
- ✅ Edit existing orders
- ✅ Delete orders (soft delete)
- ✅ View order details
- ✅ Print orders
- ✅ Status management
- ✅ Search by order number
- ✅ Entity-based access control

#### User Experience
- ✅ Responsive table design
- ✅ Loading states and error handling
- ✅ Toast notifications for actions
- ✅ Form validation
- ✅ Automatic calculations
- ✅ Clean, modern UI

### 9. Security

#### Entity Isolation
- Users can only see orders from their entity
- Superadmin can see all orders
- Proper access control on all operations

#### Data Validation
- Required field validation
- Numeric validation for portions and prices
- Date validation for order and delivery dates

### 10. Future Enhancements

Potential improvements for future versions:
- Bulk order creation
- Order templates
- Delivery scheduling
- Payment tracking
- Reporting and analytics
- Integration with inventory system

## Usage

1. **Access**: Navigate to "Customer Management" in the sidebar
2. **Create Order**: Click "Create Customer Order" button
3. **Select School**: Choose the school from the dropdown
4. **Add Items**: Add products with jumlah porsi and nilai porsi
5. **Review**: Check totals and submit order
6. **Manage**: Use actions to edit, delete, or change status

The module now perfectly matches the user's requirements for managing school meal orders with portion-based pricing and clear total calculations. 