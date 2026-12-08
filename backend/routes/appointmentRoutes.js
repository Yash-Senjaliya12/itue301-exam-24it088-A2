const router = require('express').Router();
const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../utils/asyncHandler');
const appointmentEvents = require('../events/appointmentEvents');

router.post('/', authGuard, authorize('patient'), validateAppointment, asyncHandler(async (req, res) => {
  const { doctorId, timeSlot, visitType = 'in-person' } = req.body;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });

  const clash = await Appointment.findOne({ doctorId, date: req.bookingDate, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) return res.status(409).json({ success: false, message: 'This doctor already has an appointment in that slot' });

  const fee = Math.round(visitType === 'video' ? doctor.consultationFee * 0.8 : doctor.consultationFee);
  const appointmentNo = `MS${Date.now()}${crypto.randomInt(100, 1000)}`;
  const appointment = await Appointment.create({
    appointmentNo, patientId: req.user.id, doctorId, date: req.bookingDate, timeSlot, visitType, fee
  });
  appointmentEvents.emit('appointment-booked', {
    appointmentNo, doctorName: doctor.name, date: req.bookingDate.toISOString().slice(0, 10), timeSlot
  });
  res.status(201).json({ success: true, appointment });
}));

router.get('/my', authGuard, authorize('patient'), asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 }).populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
}));

router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
  if (appointment.patientId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'You do not own this appointment' });
  if (appointment.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
  appointment.status = 'cancelled';
  await appointment.save();
  await appointment.populate('doctorId', 'name specialization');
  res.json({ success: true, appointment });
}));

const progression = ['booked', 'checked-in', 'in-consultation', 'completed'];
router.patch('/:id/status', authGuard, authorize('doctor'), asyncHandler(async (req, res) => {
  const { status } = req.body;
  const currentIndex = progression.indexOf((await Appointment.findById(req.params.id))?.status);
  if (currentIndex < 0) return res.status(404).json({ success: false, message: 'Appointment not found or already cancelled' });
  if (status !== progression[currentIndex + 1]) return res.status(400).json({ success: false, message: 'Status must move exactly one step forward' });
  const appointment = await Appointment.findById(req.params.id);
  appointment.status = status;
  await appointment.save();
  res.json({ success: true, appointment });
}));
module.exports = router;
