const mongoose = require("mongoose");

const DeliveryNoteSchema = new mongoose.Schema({
  dnNumber: String,
  soId: String,
  entityId: String,
  entityType: String,
  warehouseId: String,
  deliveryDate: Date,
  driverId: String,
  driverName: String,
  vehicleNumber: String,
  status: String,
  items: [
    {
      productId: String,
      quantity: Number,
      unit: String,
      deliveredQuantity: Number,
      batchNumber: String,
    },
  ],
  qrCode: String,
  deliveryAddress: String,
  notes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: Date,
  createdBy: String,
  isActive: { type: Boolean, default: true },
  inventoryUpdated: { type: Boolean, default: false },
});

module.exports = mongoose.model("DeliveryNote", DeliveryNoteSchema);
