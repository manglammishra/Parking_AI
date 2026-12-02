const parkingService = require('../services/parkingService');

// POST /api/reservations — Create a reservation
const createReservation = async (req, res, next) => {
  try {
    const { slotId, userId } = req.body;
    if (!slotId || !userId) {
      return res.status(400).json({ success: false, error: 'slotId and userId are required' });
    }
    const result = await parkingService.reserveSlot(slotId, userId);

    // Log the action
    await parkingService.logAgentAction({
      action: 'reservation_created',
      toolName: 'reserveSlot',
      userId,
      slotId,
      decisionSummary: `Reserved slot ${slotId} for user ${userId}`,
    });

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/reservations/:reservationId — Release a reservation
const releaseReservation = async (req, res, next) => {
  try {
    const { reservationId } = req.params;
    const reservation = await parkingService.releaseSlot(reservationId);

    await parkingService.logAgentAction({
      action: 'reservation_released',
      toolName: 'releaseSlot',
      userId: reservation.userId,
      slotId: reservation.slotId,
      decisionSummary: `Released reservation ${reservationId}, slot ${reservation.slotId} now available`,
    });

    res.json({ success: true, data: reservation });
  } catch (error) {
    next(error);
  }
};

// GET /api/reservations/active — Get all active reservations
const getActiveReservations = async (req, res, next) => {
  try {
    const { userId } = req.query;
    const reservations = await parkingService.getActiveReservations(userId);
    res.json({ success: true, data: reservations, count: reservations.length });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  releaseReservation,
  getActiveReservations,
};
