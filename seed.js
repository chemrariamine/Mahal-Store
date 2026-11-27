require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Category, Product } = require('./models');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/store-jamla');
  await Promise.all([User.deleteMany({}), Category.deleteMany({}), Product.deleteMany({})]);

  const password = await bcrypt.hash('admin123', 12);
  await User.create({ name: 'Administrateur', email: 'admin@store.ma', passwordHash: password, role: 'admin' });
  const sellerPassword = await bcrypt.hash('vendeur123', 12);
  await User.create({ name: 'Vendeur Demo', email: 'vendeur@store.ma', passwordHash: sellerPassword, role: 'seller' });

  const categories = await Category.insertMany([
    { name: 'Boissons' }, { name: 'Épicerie' }, { name: 'Entretien' }
  ]);
  await Product.insertMany([
    { name: 'Café Premium', description: 'Café torréfié 250g', price: 38, stock: 24, category: categories[1]._id },
    { name: 'Thé Vert', description: 'Boîte de 100 sachets', price: 24, stock: 18, category: categories[1]._id },
    { name: 'Eau Minérale', description: 'Pack de 6 bouteilles', price: 12, stock: 40, category: categories[0]._id },
    { name: 'Détergent', description: 'Bidon de 2 litres', price: 45, stock: 15, category: categories[2]._id }
  ]);
  console.log('Données de démonstration créées');
  await mongoose.disconnect();
}

seed().catch((error) => { console.error(error); process.exit(1); });
