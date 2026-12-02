/**
 * Parking Service — Core business logic for all parking operations.
 * 
 * This is the layer that the AI agent's tools will call.
 * Controllers call these functions for REST APIs.
 * Agent tools call these same functions for AI-driven actions.
 * 
 * This ensures the AI never touches the database directly —
 * every operation goes through validated business logic.
 */

const ParkingSlot = require('../models/ParkingSlot');
const Reservation = require('../models/Reservation');
const AgentLog = require('../models/AgentLog');
const { v4: uuidv4 } = require('uuid');

// ─── Get All Slots ───────────────────────────────────────
const getAllSlots = async () => {
  return await ParkingSlot.find().sort({ slotId: 1 }).lean();
};

// ─── Get Available Slots (optionally filtered by vehicle type) ──
const getAvailableSlots = async (vehicleType = null) => {
  const filter = { status: 'available' };
  if (vehicleType) {
    filter.vehicleType = vehicleType.toLowerCase();
  }
  return await ParkingSlot.find(filter).sort({ distance: 1 }).lean();
};

// ─── Get Parking Statistics ──────────────────────────────
const getParkingStats = async () => {
  const slots = await ParkingSlot.find().lean();

  const stats = {
    total: slots.length,
    available: slots.filter(s => s.status === 'available').length,
    occupied: slots.filter(s => s.status === 'occupied').length,
    reserved: slots.filter(s => s.status === 'reserved').length,
    byType: {
      car: {
        total: slots.filter(s => s.vehicleType === 'car').length,
        available: slots.filter(s => s.vehicleType === 'car' && s.status === 'available').length,
      },
      bike: {
        total: slots.filter(s => s.vehicleType === 'bike').length,
        available: slots.filter(s => s.vehicleType === 'bike' && s.status === 'available').length,
      },
      ev: {
        total: slots.filter(s => s.vehicleType === 'ev').length,
        available: slots.filter(s => s.vehicleType === 'ev' && s.status === 'available').length,
      },
    },
  };

  return stats;
};

// ─── Find Best Slot ──────────────────────────────────────
// Returns the best available slot based on vehicle type and preference.
// Preference can be: "nearest", "ev_charging", or default (nearest).
const findBestSlot = async (vehicleType, preference = 'nearest') => {
  const filter = { status: 'available' };

  if (vehicleType === 'ev' || preference === 'ev_charging') {
    // For EV or charging preference, find slots with charging
    filter.chargingAvailable = true;
  } else {
    filter.vehicleType = vehicleType.toLowerCase();
  }

  // Sort by distance (nearest first)
  const slots = await ParkingSlot.find(filter).sort({ distance: 1 }).lean();

  if (slots.length === 0) {
    return null;
  }

  // Return the nearest compatible slot
  return slots[0];
};

// ─── Reserve a Slot ──────────────────────────────────────
// Uses findOneAndUpdate for atomic operation to prevent double booking.
const reserveSlot = async (slotId, userId) => {
  // Atomically update: only if slot is currently "available"
  const slot = await ParkingSlot.findOneAndUpdate(
    { slotId: slotId.toUpperCase(), status: 'available' },
    {
      status: 'reserved',
      reservedBy: userId,
      reservationExpiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    },
    { new: true } // return the updated document
  );

  if (!slot) {
    // Either slot doesn't exist or it's already taken
    const exists = await ParkingSlot.findOne({ slotId: slotId.toUpperCase() });
    if (!exists) {
      throw new Error(`Slot ${slotId} does not exist`);
    }
    throw new Error(`Slot ${slotId} is not available (current status: ${exists.status})`);
  }

  // Create a reservation record
  const reservation = await Reservation.create({
    reservationId: `RES-${uuidv4().slice(0, 8)}`,
    userId,
    slotId: slot.slotId,
    vehicleType: slot.vehicleType,
    status: 'active',
    expiresAt: slot.reservationExpiresAt,
  });

  return { slot, reservation };
};

// ─── Release a Reservation ───────────────────────────────
const releaseSlot = async (reservationId) => {
  const reservation = await Reservation.findOne({
    reservationId,
    status: 'active',
  });

  if (!reservation) {
    throw new Error(`No active reservation found with ID: ${reservationId}`);
  }

  // Release the slot (mark available again)
  await ParkingSlot.findOneAndUpdate(
    { slotId: reservation.slotId },
    {
      status: 'available',
      reservedBy: null,
      reservationExpiresAt: null,
    }
  );

  // Update reservation status
  reservation.status = 'released';
  reservation.releasedAt = new Date();
  await reservation.save();

  return reservation;
};

// ─── Check Slot Status ───────────────────────────────────
const checkSlotStatus = async (slotId) => {
  const slot = await ParkingSlot.findOne({ slotId: slotId.toUpperCase() }).lean();
  if (!slot) {
    throw new Error(`Slot ${slotId} does not exist`);
  }
  return slot;
};

// ─── Get Active Reservations ─────────────────────────────
const getActiveReservations = async (userId = null) => {
  const filter = { status: 'active' };
  if (userId) filter.userId = userId;
  return await Reservation.find(filter).sort({ createdAt: -1 }).lean();
};

// ─── Simulate Occupancy Toggle + Autonomous Reallocation ─
// For demo: toggle a slot between available/occupied.
// If the slot is reserved, it simulates it becoming unavailable,
// triggers autonomous conflict detection, and reallocates the reservation.
const simulateOccupancy = async (slotId, newStatus) => {
  const validStatuses = ['available', 'occupied'];
  if (!validStatuses.includes(newStatus)) {
    throw new Error(`Invalid status. Use: ${validStatuses.join(', ')}`);
  }

  const normalizedId = slotId.toUpperCase();

  // Check if there is an active reservation BEFORE updating the slot
  const activeReservation = newStatus === 'occupied'
    ? await Reservation.findOne({ slotId: normalizedId, status: 'active' })
    : null;

  const slot = await ParkingSlot.findOneAndUpdate(
    { slotId: normalizedId },
    {
      status: newStatus,
      reservedBy: null,
      reservationExpiresAt: null,
    },
    { new: true }
  );

  if (!slot) {
    throw new Error(`Slot ${slotId} does not exist`);
  }

  let reallocation = null;

  if (activeReservation) {
    // 1. Detect availability change & log conflict
    await logAgentAction({
      action: 'conflict_detected',
      toolName: 'checkSlotStatus',
      userId: activeReservation.userId,
      slotId: normalizedId,
      decisionSummary: `Detected parking conflict: reserved slot ${normalizedId} (${activeReservation.reservationId}) became occupied unexpectedly`,
      status: 'success',
    });

    // 2. Retrieve & compare compatible alternatives
    const alternatives = await getAvailableSlots(activeReservation.vehicleType);
    await logAgentAction({
      action: 'checking_alternatives',
      toolName: 'getAvailableSlots',
      userId: activeReservation.userId,
      slotId: normalizedId,
      decisionSummary: `Found ${alternatives.length} compatible ${activeReservation.vehicleType} alternative(s); comparing distances`,
      status: alternatives.length > 0 ? 'success' : 'failed',
    });

    // 3. Reallocate to the best available alternative
    try {
      const reallocated = await reallocateSlot(activeReservation.reservationId);
      const notification = `Conflict detected on slot ${normalizedId}! I automatically reallocated your ${activeReservation.vehicleType} reservation to slot ${reallocated.newSlot.slotId} (${reallocated.newSlot.distance}m from entrance). New Reservation ID: ${reallocated.newReservation.reservationId}.`;

      await logAgentAction({
        action: 'autonomous_reallocation',
        toolName: 'reallocateSlot',
        userId: activeReservation.userId,
        slotId: reallocated.newSlot.slotId,
        decisionSummary: `Automatically reallocated ${normalizedId} → ${reallocated.newSlot.slotId} (${reallocated.newSlot.distance}m). New ID: ${reallocated.newReservation.reservationId}`,
        status: 'success',
      });

      reallocation = {
        ...reallocated,
        notification,
      };
    } catch (err) {
      // Mark old reservation as expired/unfulfilled if no alternative exists
      activeReservation.status = 'expired';
      await activeReservation.save();

      await logAgentAction({
        action: 'reallocation_failed',
        toolName: 'reallocateSlot',
        userId: activeReservation.userId,
        slotId: normalizedId,
        decisionSummary: `Autonomous reallocation failed for ${normalizedId}: ${err.message}`,
        status: 'failed',
      });

      reallocation = {
        oldSlotId: normalizedId,
        newSlot: null,
        newReservation: null,
        notification: `Conflict detected on slot ${normalizedId}, and no compatible ${activeReservation.vehicleType} alternatives are currently available.`,
      };
    }
  }

  return { slot, affectedReservation: activeReservation, reallocation };
};

// ─── Reset Demo Data ─────────────────────────────────────
const INITIAL_SLOTS = [
  { slotId: 'A1', vehicleType: 'car',  distance: 10,  chargingAvailable: false, status: 'available' },
  { slotId: 'A2', vehicleType: 'car',  distance: 20,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'A3', vehicleType: 'car',  distance: 30,  chargingAvailable: false, status: 'available' },
  { slotId: 'A4', vehicleType: 'car',  distance: 40,  chargingAvailable: false, status: 'available' },
  { slotId: 'A5', vehicleType: 'car',  distance: 50,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'A6', vehicleType: 'car',  distance: 60,  chargingAvailable: false, status: 'available' },
  { slotId: 'B1', vehicleType: 'car',  distance: 70,  chargingAvailable: false, status: 'available' },
  { slotId: 'B2', vehicleType: 'car',  distance: 80,  chargingAvailable: false, status: 'available' },
  { slotId: 'B3', vehicleType: 'car',  distance: 90,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'B4', vehicleType: 'car',  distance: 100, chargingAvailable: false, status: 'available' },
  { slotId: 'B5', vehicleType: 'car',  distance: 110, chargingAvailable: false, status: 'available' },
  { slotId: 'B6', vehicleType: 'car',  distance: 120, chargingAvailable: false, status: 'available' },
  { slotId: 'C1', vehicleType: 'bike', distance: 15,  chargingAvailable: false, status: 'available' },
  { slotId: 'C2', vehicleType: 'bike', distance: 25,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'C3', vehicleType: 'bike', distance: 30,  chargingAvailable: false, status: 'available' },
  { slotId: 'C4', vehicleType: 'bike', distance: 35,  chargingAvailable: false, status: 'available' },
  { slotId: 'C5', vehicleType: 'bike', distance: 40,  chargingAvailable: false, status: 'available' },
  { slotId: 'C6', vehicleType: 'bike', distance: 50,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'D1', vehicleType: 'ev',   distance: 80,  chargingAvailable: true,  status: 'available' },
  { slotId: 'D2', vehicleType: 'ev',   distance: 100, chargingAvailable: true,  status: 'available' },
  { slotId: 'D3', vehicleType: 'ev',   distance: 120, chargingAvailable: true,  status: 'occupied'  },
  { slotId: 'D4', vehicleType: 'car',  distance: 130, chargingAvailable: false, status: 'available' },
  { slotId: 'D5', vehicleType: 'car',  distance: 140, chargingAvailable: false, status: 'available' },
  { slotId: 'D6', vehicleType: 'car',  distance: 150, chargingAvailable: false, status: 'available' },
];

const resetParkingData = async () => {
  await ParkingSlot.deleteMany({});
  await Reservation.deleteMany({});
  await AgentLog.deleteMany({});
  const inserted = await ParkingSlot.insertMany(INITIAL_SLOTS);
  return { count: inserted.length };
};

// ─── Reallocate Slot ─────────────────────────────────────
// Find an alternative slot and move the reservation to it.
const reallocateSlot = async (reservationId) => {
  const reservation = await Reservation.findOne({
    reservationId,
    status: { $in: ['active', 'reallocated'] },
  });

  if (!reservation) {
    throw new Error(`No reservation found with ID: ${reservationId}`);
  }

  // Find the best alternative slot of the same vehicle type
  const alternative = await findBestSlot(reservation.vehicleType);

  if (!alternative) {
    throw new Error(`No alternative ${reservation.vehicleType} slots available`);
  }

  // Reserve the new slot
  const { slot: newSlot, reservation: newReservation } = await reserveSlot(
    alternative.slotId,
    reservation.userId
  );

  // Mark old reservation as reallocated
  reservation.status = 'reallocated';
  await reservation.save();

  return {
    oldSlotId: reservation.slotId,
    newSlot,
    newReservation,
  };
};

// ─── Log Agent Action ────────────────────────────────────
const logAgentAction = async (logData) => {
  return await AgentLog.create({
    action: logData.action,
    toolName: logData.toolName || null,
    userId: logData.userId || null,
    slotId: logData.slotId || null,
    decisionSummary: logData.decisionSummary,
    status: logData.status || 'success',
  });
};

// ─── Get Agent Logs ──────────────────────────────────────
const getAgentLogs = async (limit = 50) => {
  return await AgentLog.find()
    .sort({ timestamp: -1 })
    .limit(limit)
    .lean();
};

module.exports = {
  getAllSlots,
  getAvailableSlots,
  getParkingStats,
  findBestSlot,
  reserveSlot,
  releaseSlot,
  checkSlotStatus,
  getActiveReservations,
  simulateOccupancy,
  reallocateSlot,
  logAgentAction,
  getAgentLogs,
  resetParkingData,
};
