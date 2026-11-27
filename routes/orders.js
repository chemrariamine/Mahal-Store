const express = require('express');
const { Product, Order } = require('../models');
const { requireAuth } = require('../middleware');

const router = express.Router();
router.use(requireAuth);

router.post('/', async (req, res) => {
  const { customerName, items, pricingMode } = req.body;
  if (!customerName?.trim() || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Client et produits requis' });
  }

  try {
    const prepared = [];
    let total = 0;
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) throw Object.assign(new Error('Quantité invalide'), { status: 400 });
      const product = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );
      if (!product) {
        const existing = await Product.findById(item.productId).select('name stock');
        if (!existing) throw Object.assign(new Error('Produit introuvable'), { status: 404 });
        throw Object.assign(new Error(`Stock insuffisant: ${existing.name}`), { status: 409 });
      }
      const orderPrice = pricingMode === 'distributor'
        ? Math.max(0, product.price - 20)
        : product.price;
      prepared.push({ product: product._id, name: product.name, price: orderPrice, quantity });
      total += orderPrice * quantity;
    }
    const order = await Order.create({
      seller: req.session.user.id,
      customerName: customerName.trim(),
      pricingMode: pricingMode === 'distributor' ? 'distributor' : 'seller',
      items: prepared,
      total
    });
    res.status(201).json(await order.populate('seller', 'name email'));
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Erreur serveur' });
  }
});

router.get('/mine', async (req, res) => {
  const orders = await Order.find({ seller: req.session.user.id }).sort({ createdAt: -1 }).populate('seller', 'name');
  res.json(orders);
});

module.exports = router;
