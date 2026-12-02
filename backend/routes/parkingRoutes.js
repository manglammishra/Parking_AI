const express = require('express');
const router = express.Router();
const {
  getAllSlots,
  getAvailableSlots,
  getParkingStats,
  findBestSlot,
  checkSlotStatus,
  simulateOccupancy,
  resetParkingData,
} = require('../controllers/parkingController');

router.get('/slots', getAllSlots);             // All 24 slots
router.get('/available', getAvailableSlots);   // Available (optionally ?vehicleType=car)
router.get('/stats', getParkingStats);         // Dashboard stats
router.get('/best', findBestSlot);             // Best slot (?vehicleType=car&preference=nearest)
router.get('/slot/:slotId', checkSlotStatus);  // Specific slot status
router.post('/simulate', simulateOccupancy);   // Toggle occupancy for demo
router.post('/reset', resetParkingData);       // Reset demo data

module.exports = router;
