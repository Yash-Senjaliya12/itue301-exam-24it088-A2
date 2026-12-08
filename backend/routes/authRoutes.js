const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password || !phone) return res.status(400).json({ success: false, message: 'name, email, password and phone are required' });
  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hash, phone, role: 'patient' });
  res.status(201).json({ success: true, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  const token = jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));
module.exports = router;
