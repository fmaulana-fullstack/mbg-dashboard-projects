const express = require('express');
const router = express.Router();
const controller = require('../controllers/deliveryNote.controller');

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);
router.put('/:id/update-inventory', controller.updateInventory);
router.put('/:id/set-delivered', controller.setDelivered);

module.exports = router; 