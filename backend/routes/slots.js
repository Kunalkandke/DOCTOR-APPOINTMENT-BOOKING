const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const moment = require('moment');

// GET available slots for a doctor on a given date
router.get('/:doctorId', async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: 'Date is required (YYYY-MM-DD)' });

    const doctor = await Doctor.findById(req.params.doctorId);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

    // Check if doctor works on this day
    const dayName = moment(date, 'YYYY-MM-DD').format('dddd');
    if (!doctor.availableDays.includes(dayName)) {
      return res.json({ slots: [], message: `Doctor is not available on ${dayName}` });
    }

    // Generate all possible slots
    const allSlots = [];
    let current = moment(`${date} ${doctor.workingHours.start}`, 'YYYY-MM-DD HH:mm');
    const end = moment(`${date} ${doctor.workingHours.end}`, 'YYYY-MM-DD HH:mm');
    while (current.isBefore(end)) {
      allSlots.push(current.format('HH:mm'));
      current.add(doctor.slotDuration, 'minutes');
    }

    // Get booked slots
    const booked = await Appointment.find({
      doctor: req.params.doctorId,
      date,
      status: { $in: ['pending', 'confirmed'] }
    }).select('timeSlot');
    const bookedTimes = booked.map(a => a.timeSlot);

    // Mark availability
    const now = moment();
    const slots = allSlots.map(time => ({
      time,
      available: !bookedTimes.includes(time) && moment(`${date} ${time}`).isAfter(now)
    }));

    res.json({ slots, doctor: { name: doctor.name, slotDuration: doctor.slotDuration } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
