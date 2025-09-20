const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const { estimatedRideDurationHours } = require('../utils/rideDuration');

// Add a new vehicle
router.post('/', async (req, res) => {
  try {
    const { name, capacityKg, tyres } = req.body;

    if (!name || typeof name !== 'string')
      return res.status(400).json({ message: 'Invalid name' });

    if (typeof capacityKg !== 'number' || capacityKg <= 0)
      return res.status(400).json({ message: 'Invalid capacityKg' });

    if (typeof tyres !== 'number' || tyres <= 0)
      return res.status(400).json({ message: 'Invalid tyres' });

    const vehicle = new Vehicle({ name, capacityKg, tyres });
    await vehicle.save();

    res.status(201).json(vehicle);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available vehicles
router.get('/available', async (req, res) => {
  try {
    const { capacityRequired, fromPincode, toPincode, startTime } = req.query;

    if (!capacityRequired || !fromPincode || !toPincode || !startTime) {
      return res.status(400).json({ message: 'Missing query params' });
    }

    const capacityReqNum = parseInt(capacityRequired, 10);
    if (Number.isNaN(capacityReqNum)) return res.status(400).json({ message: 'Invalid capacityRequired' });

    const durationHours = estimatedRideDurationHours(fromPincode, toPincode);
    const start = new Date(startTime);
    if (Number.isNaN(start.getTime())) return res.status(400).json({ message: 'Invalid startTime' });

    const end = new Date(start.getTime() + durationHours * 60 * 60 * 1000);

    // Find vehicles with enough capacity
    const vehicles = await Vehicle.find({ capacityKg: { $gte: capacityReqNum } }).lean();

    // Find conflicting bookings
    const conflicts = await Booking.find({
      vehicleId: { $in: vehicles.map(v => v._id) },
      startTime: { $lt: end },
      endTime: { $gt: start }
    }).select('vehicleId');

    const bookedSet = new Set(conflicts.map(c => c.vehicleId.toString()));

    const available = vehicles
      .filter(v => !bookedSet.has(v._id.toString()))
      .map(v => ({ ...v, estimatedRideDurationHours: durationHours }));

    res.json(available);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
