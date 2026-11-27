const express = require('express');
const { Product, Category } = require('../models');
const { requireAuth } = require('../middleware');

const router = express.Router();
router.use(requireAuth);

router.get('/categories', async (req, res) => {
  res.json(await Category.find().sort({ name: 1 }));
});

router.get('/products', async (req, res) => {
  const query = {};
  if (req.query.category) query.category = req.query.category;
  if (req.query.search) query.name = { $regex: req.query.search, $options: 'i' };
  const products = await Product.find(query).populate('category').sort({ name: 1 });
  res.json(products);
});

module.exports = router;
