const DeliveryNote = require("../models/deliveryNote.model");
const InventoryItem = require("../models/inventoryItem.model");
const StockMovement = require("../models/stockMovement.model");

exports.getAll = async (req, res) => {
  const items = await DeliveryNote.find();
  res.json(items);
};

exports.getById = async (req, res) => {
  const item = await DeliveryNote.findById(req.params.id);
  res.json(item);
};

exports.create = async (req, res) => {
  const item = new DeliveryNote(req.body);
  await item.save();
  res.status(201).json(item);
};

exports.update = async (req, res) => {
  const prev = await DeliveryNote.findById(req.params.id);
  const item = await DeliveryNote.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  // Jika status berubah ke 'in-progress' atau 'delivered', update inventory & stock movement
  if (
    (prev.status !== "in-progress" && req.body.status === "in-progress") ||
    (prev.status !== "delivered" && req.body.status === "delivered")
  ) {
    for (const dnItem of item.items) {
      if (dnItem.deliveredQuantity > 0) {
        // Kurangi inventory
        let inv = await InventoryItem.findOne({
          productId: dnItem.productId,
          warehouseId: item.entityId, // Asumsikan entityId adalah warehouseId tujuan
          batchNumber: dnItem.batchNumber || null,
        });
        if (inv) {
          inv.quantity -= dnItem.deliveredQuantity;
          if (inv.quantity < 0) inv.quantity = 0;
          await inv.save();
        }
        // Catat stock movement
        await StockMovement.create({
          productId: dnItem.productId,
          warehouseId: item.entityId, // Asumsikan entityId adalah warehouseId tujuan
          movementType: "out",
          quantity: dnItem.deliveredQuantity,
          unit: dnItem.unit,
          referenceType: "DN",
          referenceId: item._id,
          batchNumber: dnItem.batchNumber,
          notes: `Delivery Note ${item.dnNumber}`,
          createdBy: item.driverId || "system",
        });
      }
    }
  }

  res.json(item);
};

exports.remove = async (req, res) => {
  await DeliveryNote.findByIdAndDelete(req.params.id);
  res.status(204).end();
};
