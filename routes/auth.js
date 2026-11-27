const express = require('express');
const { User } = require('../models');
const { requireAuth } = require('../middleware');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis' });
  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user || !(await user.verifyPassword(password))) {
    return res.status(401).json({ message: 'Identifiants incorrects' });
  }
  req.session.user = { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
  res.json({ user: req.session.user });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.session.user });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Déconnexion réussie' }));
});

module.exports = router;
