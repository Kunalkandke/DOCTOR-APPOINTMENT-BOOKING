const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const { protect, adminOnly } = require('../middleware/auth');

// GET all doctors (public)
router.get('/', async (req, res) => {
  try {
    const { specialty, search } = req.query;
    let query = { isActive: true };
    if (specialty) query.specialty = specialty;
    if (search) query.name = { $regex: search, $options: 'i' };
    const doctors = await Doctor.find(query).sort({ rating: -1 });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single doctor
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET specialties list
router.get('/meta/specialties', async (req, res) => {
  try {
    const specialties = await Doctor.distinct('specialty', { isActive: true });
    res.json(specialties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create doctor (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const doctor = await Doctor.create(req.body);
    res.status(201).json(doctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update doctor (admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
    res.json(doctor);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE doctor (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Doctor.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Doctor deactivated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
