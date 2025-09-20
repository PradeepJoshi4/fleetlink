const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const { estimatedRideDurationHours } = require('../utils/rideDuration');

// Create a booking
router.post('/', async (req, res) => {
  try {
    const { vehicleId, fromPincode, toPincode, startTime, customerId } = req.body;

    if (!vehicleId || !fromPincode || !toPincode || !startTime || !customerId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

    const durationHours = estimatedRideDurationHours(fromPincode, toPincode);
    const start = new Date(startTime);
    if (Number.isNaN(start.getTime())) return res.status(400).json({ message: 'Invalid startTime' });

    const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);

    // Check overlapping bookings
    const conflict = await Booking.findOne({
      vehicleId,
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    if (conflict) {
      return res.status(409).json({ message: 'Vehicle already booked for this time' });
    }

    const booking = new Booking({ vehicleId, fromPincode, toPincode, startTime: start, endTime: end, customerId });
    await booking.save();

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
