const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { User, Category, Product, Order } = require('../models');
const { requireAdmin } = require('../middleware');

const router = express.Router();
router.use(requireAdmin);

router.get('/dashboard', async (req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [todayOrders, pending, availableProducts, sales] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: start } }),
    Order.countDocuments({ status: 'pending' }),
    Product.countDocuments({ stock: { $gt: 0 } }),
    Order.aggregate([
      { $match: { status: 'confirmed', createdAt: { $gte: start } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ])
  ]);
  res.json({ todayOrders, pending, availableProducts, todaySales: sales[0]?.total || 0 });
});

router.get('/orders', async (req, res) => {
  const query = {};
  if (req.query.seller) query.seller = req.query.seller;
  if (req.query.pricingMode) query.pricingMode = req.query.pricingMode;
  res.json(await Order.find(query).populate('seller', 'name email').sort({ createdAt: -1 }));
});

router.patch('/orders/:id/confirm', async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, { status: 'confirmed' }, { new: true }).populate('seller', 'name');
  if (!order) return res.status(404).json({ message: 'Commande introuvable' });
  res.json(order);
});

router.post('/categories', async (req, res) => {
  try { res.status(201).json(await Category.create({ name: req.body.name })); }
  catch (error) { res.status(400).json({ message: error.message }); }
});
router.patch('/categories/:id', async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true, runValidators: true });
  if (!category) return res.status(404).json({ message: 'Catégorie introuvable' });
  res.json(category);
});
router.delete('/categories/:id', async (req, res) => {
  if (await Product.exists({ category: req.params.id })) return res.status(409).json({ message: 'Catégorie utilisée par des produits' });
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Catégorie supprimée' });
});

router.post('/products', async (req, res) => {
  try { res.status(201).json(await Product.create(req.body)); }
  catch (error) { res.status(400).json({ message: error.message }); }
});
router.patch('/products/:id', async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('category');
  if (!product) return res.status(404).json({ message: 'Produit introuvable' });
  res.json(product);
});
router.delete('/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Produit supprimé' });
});

router.get('/sellers', async (req, res) => {
  res.json(await User.find({ role: 'seller' }).select('name email createdAt').sort({ name: 1 }));
});
router.post('/sellers', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Nom, email et mot de passe requis' });
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role: 'seller' });
    res.status(201).json({ id: user._id, name: user.name, email: user.email });
  } catch (error) { res.status(400).json({ message: error.message }); }
});
router.delete('/sellers/:id', async (req, res) => {
  await User.findOneAndDelete({ _id: req.params.id, role: 'seller' });
  res.json({ message: 'Vendeur supprimé' });
});

router.post('/backup', async (req, res) => {
  const keyValue = process.env.ENCRYPTION_KEY;
  if (!keyValue) return res.status(500).json({ message: 'ENCRYPTION_KEY non configurée' });
  const key = crypto.createHash('sha256').update(keyValue).digest();
  const iv = crypto.randomBytes(12);
  const [users, categories, products, orders] = await Promise.all([
    User.find().lean(), Category.find().lean(), Product.find().lean(), Order.find().lean()
  ]);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const plaintext = JSON.stringify({ createdAt: new Date(), users, categories, products, orders });
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const payload = Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64');
  const backupDir = path.join(process.cwd(), 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const filename = `store-${new Date().toISOString().replace(/[:.]/g, '-')}.enc`;
  fs.writeFileSync(path.join(backupDir, filename), payload, { mode: 0o600 });
  res.json({ message: 'Sauvegarde chiffrée créée', filename });
});

module.exports = router;
