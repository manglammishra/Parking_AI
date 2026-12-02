const express = require('express');
const router = express.Router();
const {
  createReservation,
  releaseReservation,
  getActiveReservations,
} = require('../controllers/reservationController');

router.post('/', createReservation);                      // Reserve a slot
router.delete('/:reservationId', releaseReservation);     // Release reservation
router.get('/active', getActiveReservations);             // Active reservations

module.exports = router;
