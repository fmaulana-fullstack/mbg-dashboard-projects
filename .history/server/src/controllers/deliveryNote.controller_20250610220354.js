const DeliveryNote = require('../models/deliveryNote.model');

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
  const item = await DeliveryNote.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(item);
};

exports.remove = async (req, res) => {
  await DeliveryNote.findByIdAndDelete(req.params.id);
  res.status(204).end();
}; 