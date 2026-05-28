const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { protect, adminOnly } = require('../middleware/auth');

// Dashboard stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalPatients, totalDoctors, totalAppointments, pending, confirmed, completed, cancelled, revenue] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      Doctor.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'confirmed' }),
      Appointment.countDocuments({ status: 'completed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$fees' } } }
      ])
    ]);
    res.json({
      totalPatients, totalDoctors, totalAppointments,
      byStatus: { pending, confirmed, completed, cancelled },
      revenue: revenue[0]?.total || 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All appointments (admin)
router.get('/appointments', protect, adminOnly, async (req, res) => {
  try {
    const { status, date } = req.query;
    let query = {};
    if (status) query.status = status;
    if (date) query.date = date;
    const appointments = await Appointment.find(query)
      .populate('doctor', 'name specialty')
      .populate('patient', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// All patients (admin)
router.get('/patients', protect, adminOnly, async (req, res) => {
  try {
    const patients = await User.find({ role: 'patient' }).select('-password').sort({ createdAt: -1 });
    res.json(patients);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Seed demo data
router.post('/seed', protect, adminOnly, async (req, res) => {
  try {
    const demoSpecialties = [
      { name: 'Dr. Arjun Sharma', specialty: 'Cardiologist', email: 'arjun@medibook.com', experience: 12, rating: 4.8, reviewCount: 234, fees: 800, bio: 'Expert in cardiovascular diseases with 12 years of experience at AIIMS.', availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'], workingHours: { start: '09:00', end: '17:00' } },
      { name: 'Dr. Priya Patel', specialty: 'Dermatologist', email: 'priya@medibook.com', experience: 8, rating: 4.7, reviewCount: 189, fees: 600, bio: 'Specializes in skin disorders, cosmetic dermatology, and hair treatment.', availableDays: ['Monday','Wednesday','Friday','Saturday'], workingHours: { start: '10:00', end: '18:00' } },
      { name: 'Dr. Rahul Mehta', specialty: 'Orthopedic', email: 'rahul@medibook.com', experience: 15, rating: 4.9, reviewCount: 312, fees: 900, bio: 'Joint replacement and sports injury specialist.', availableDays: ['Tuesday','Thursday','Friday'], workingHours: { start: '08:00', end: '14:00' } },
      { name: 'Dr. Sneha Gupta', specialty: 'Pediatrician', email: 'sneha@medibook.com', experience: 10, rating: 4.6, reviewCount: 267, fees: 500, bio: 'Passionate about child health, vaccinations, and developmental care.', availableDays: ['Monday','Tuesday','Wednesday','Thursday','Friday'], workingHours: { start: '09:00', end: '17:00' } },
      { name: 'Dr. Vikram Singh', specialty: 'Neurologist', email: 'vikram@medibook.com', experience: 18, rating: 4.8, reviewCount: 198, fees: 1200, bio: 'Expert in brain and nervous system disorders, epilepsy, and stroke management.', availableDays: ['Monday','Wednesday','Thursday'], workingHours: { start: '10:00', end: '16:00' } },
      { name: 'Dr. Meera Nair', specialty: 'Gynecologist', email: 'meera@medibook.com', experience: 14, rating: 4.7, reviewCount: 345, fees: 700, bio: "Women's health specialist with focus on reproductive health and prenatal care.", availableDays: ['Monday','Tuesday','Thursday','Friday','Saturday'], workingHours: { start: '09:00', end: '15:00' } }
    ];
    await Doctor.deleteMany({});
    await Doctor.insertMany(demoSpecialties);
    res.json({ message: 'Demo doctors seeded successfully', count: demoSpecialties.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
