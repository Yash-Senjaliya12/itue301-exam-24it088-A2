const router = require('express').Router();
const NodeCache = require('node-cache');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../utils/asyncHandler');
const doctorCache = new NodeCache({ stdTTL: 60, checkperiod: 15 });

router.get('/', asyncHandler(async (_req, res) => {
  const cached = doctorCache.get('doctors:all');
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, doctors: cached });
  }
  const doctors = await Doctor.find().select('name specialization consultationFee isAvailable').lean();
  doctorCache.set('doctors:all', doctors);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, doctors });
}));

router.patch('/:id', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  if (typeof req.body.isAvailable !== 'boolean') return res.status(400).json({ success: false, message: 'isAvailable must be a Boolean' });
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isAvailable: req.body.isAvailable }, { new: true, runValidators: true })
    .select('name specialization consultationFee isAvailable');
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
  doctorCache.del('doctors:all');
  res.json({ success: true, doctor });
}));
module.exports = router;
