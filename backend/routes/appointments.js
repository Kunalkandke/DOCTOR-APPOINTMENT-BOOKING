const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { protect, adminOnly } = require('../middleware/auth');

// Book appointment
router.post('/', protect, async (req, res) => {
  try {
    const { doctorId, date, timeSlot, reason } = req.body;
    if (!doctorId || !date || !timeSlot) {
      return res.status(400).json({ message: 'Doctor, date and time slot are required' });
    }

    // Check for conflict
    const conflict = await Appointment.findOne({
      doctor: doctorId, date, timeSlot,
      status: { $in: ['pending', 'confirmed'] }
    });
    if (conflict) return res.status(409).json({ message: 'This slot is already booked' });

    // Check patient doesn't double-book same doctor same day
    const duplicate = await Appointment.findOne({
      patient: req.user._id, doctor: doctorId, date,
      status: { $in: ['pending', 'confirmed'] }
    });
    if (duplicate) return res.status(409).json({ message: 'You already have an appointment with this doctor on this date' });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctorId,
      date, timeSlot, reason,
      fees: doctor.fees
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor', 'name specialty avatar fees location')
      .populate('patient', 'name email phone');

    res.status(201).json(populated);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Slot already booked' });
    res.status(500).json({ message: err.message });
  }
});

// Get my appointments (patient)
router.get('/my', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate('doctor', 'name specialty avatar fees location phone')
      .sort({ date: -1, timeSlot: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single appointment
router.get('/:id', protect, async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id)
      .populate('doctor', 'name specialty avatar fees location')
      .populate('patient', 'name email phone');
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    if (appt.patient._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(appt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel appointment (patient or admin)
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    if (appt.patient.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (appt.status === 'completed') return res.status(400).json({ message: 'Cannot cancel completed appointment' });
    appt.status = 'cancelled';
    appt.updatedAt = Date.now();
    await appt.save();
    res.json(appt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: update status
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const appt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true }
    ).populate('doctor', 'name specialty').populate('patient', 'name email');
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    res.json(appt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
