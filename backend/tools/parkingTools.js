/**
 * Parking Tools — Maps AI tool requests to actual backend functions.
 * 
 * HOW THIS WORKS:
 * ───────────────
 * When Gemini returns a function call like:
 *   { name: "findBestSlot", args: { vehicleType: "car", preference: "nearest" } }
 * 
 * The agent service looks up the function name in this map and calls:
 *   toolMap["findBestSlot"]({ vehicleType: "car", preference: "nearest" })
 * 
 * Each function here wraps a parkingService method, adds validation,
 * and returns a structured result that gets sent back to Gemini.
 * 
 * This is the SECURITY LAYER — the AI can only call functions defined here.
 * It cannot construct arbitrary database queries.
 */

const parkingService = require('../services/parkingService');

const toolMap = {
  getAvailableSlots: async (args) => {
    const slots = await parkingService.getAvailableSlots(args.vehicleType || null);
    return {
      availableCount: slots.length,
      slots: slots.map(s => ({
        slotId: s.slotId,
        vehicleType: s.vehicleType,
        distance: s.distance,
        chargingAvailable: s.chargingAvailable,
      })),
    };
  },

  getParkingStatus: async () => {
    return await parkingService.getParkingStats();
  },

  findBestSlot: async (args) => {
    const slot = await parkingService.findBestSlot(args.vehicleType, args.preference);
    if (!slot) {
      return { found: false, message: `No available ${args.vehicleType} slots found.` };
    }
    return {
      found: true,
      slot: {
        slotId: slot.slotId,
        vehicleType: slot.vehicleType,
        distance: slot.distance,
        chargingAvailable: slot.chargingAvailable,
      },
    };
  },

  reserveSlot: async (args) => {
    const result = await parkingService.reserveSlot(args.slotId, args.userId);
    return {
      success: true,
      reservationId: result.reservation.reservationId,
      slotId: result.slot.slotId,
      vehicleType: result.slot.vehicleType,
      distance: result.slot.distance,
      expiresAt: result.reservation.expiresAt,
    };
  },

  releaseSlot: async (args) => {
    const reservation = await parkingService.releaseSlot(args.reservationId);
    return {
      success: true,
      reservationId: reservation.reservationId,
      slotId: reservation.slotId,
      status: reservation.status,
    };
  },

  checkSlotStatus: async (args) => {
    const slot = await parkingService.checkSlotStatus(args.slotId);
    return {
      slotId: slot.slotId,
      vehicleType: slot.vehicleType,
      status: slot.status,
      distance: slot.distance,
      chargingAvailable: slot.chargingAvailable,
      reservedBy: slot.reservedBy,
    };
  },

  getActiveReservations: async (args) => {
    const reservations = await parkingService.getActiveReservations(args.userId || null);
    return {
      count: reservations.length,
      reservations: reservations.map(r => ({
        reservationId: r.reservationId,
        slotId: r.slotId,
        vehicleType: r.vehicleType,
        userId: r.userId,
        expiresAt: r.expiresAt,
      })),
    };
  },

  reallocateSlot: async (args) => {
    const result = await parkingService.reallocateSlot(args.reservationId);
    return {
      success: true,
      oldSlotId: result.oldSlotId,
      newSlotId: result.newSlot.slotId,
      newReservationId: result.newReservation.reservationId,
      distance: result.newSlot.distance,
      vehicleType: result.newSlot.vehicleType,
    };
  },
};

module.exports = { toolMap };
