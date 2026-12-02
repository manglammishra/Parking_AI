const parkingService = require('../services/parkingService');

// GET /api/parking/slots — All slots
const getAllSlots = async (req, res, next) => {
  try {
    const slots = await parkingService.getAllSlots();
    res.json({ success: true, data: slots });
  } catch (error) {
    next(error);
  }
};

// GET /api/parking/available?vehicleType=car — Available slots
const getAvailableSlots = async (req, res, next) => {
  try {
    const { vehicleType } = req.query;
    const slots = await parkingService.getAvailableSlots(vehicleType);
    res.json({ success: true, data: slots, count: slots.length });
  } catch (error) {
    next(error);
  }
};

// GET /api/parking/stats — Dashboard statistics
const getParkingStats = async (req, res, next) => {
  try {
    const stats = await parkingService.getParkingStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

// GET /api/parking/best?vehicleType=car&preference=nearest — AI-friendly
const findBestSlot = async (req, res, next) => {
  try {
    const { vehicleType, preference } = req.query;
    if (!vehicleType) {
      return res.status(400).json({ success: false, error: 'vehicleType is required' });
    }
    const slot = await parkingService.findBestSlot(vehicleType, preference);
    if (!slot) {
      return res.json({ success: true, data: null, message: `No available ${vehicleType} slots` });
    }
    res.json({ success: true, data: slot });
  } catch (error) {
    next(error);
  }
};

// GET /api/parking/slot/:slotId — Check specific slot
const checkSlotStatus = async (req, res, next) => {
  try {
    const slot = await parkingService.checkSlotStatus(req.params.slotId);
    res.json({ success: true, data: slot });
  } catch (error) {
    next(error);
  }
};

// POST /api/parking/simulate — Toggle occupancy for demo
const simulateOccupancy = async (req, res, next) => {
  try {
    const { slotId, status } = req.body;
    if (!slotId || !status) {
      return res.status(400).json({ success: false, error: 'slotId and status are required' });
    }
    const result = await parkingService.simulateOccupancy(slotId, status);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// POST /api/parking/reset — Reset demo slots, reservations, and logs
const resetParkingData = async (req, res, next) => {
  try {
    const result = await parkingService.resetParkingData();
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllSlots,
  getAvailableSlots,
  getParkingStats,
  findBestSlot,
  checkSlotStatus,
  simulateOccupancy,
  resetParkingData,
};
