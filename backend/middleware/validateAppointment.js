const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../constants');
module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;
  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'doctorId must be a valid ObjectId' });
  }
  if (!date || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ success: false, message: 'A valid date is required' });
  }
  const parsed = new Date(date);
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const dateOnly = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
  if (dateOnly < today) return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past' });
  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid time slot' });
  }
  if (!VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Invalid visit type' });
  }
  req.bookingDate = dateOnly;
  next();
};
