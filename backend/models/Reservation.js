const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  // Unique reservation ID like "RES-a1b2c3"
  reservationId: {
    type: String,
    required: true,
    unique: true,
  },

  // Simulated user ID (no auth needed for demo)
  userId: {
    type: String,
    required: true,
  },

  // Which slot is reserved
  slotId: {
    type: String,
    required: true,
  },

  // Vehicle type for this reservation
  vehicleType: {
    type: String,
    required: true,
    enum: ['car', 'bike', 'ev'],
  },

  // Reservation lifecycle status
  status: {
    type: String,
    required: true,
    enum: ['active', 'released', 'expired', 'reallocated'],
    default: 'active',
  },

  // When the reservation was made
  createdAt: {
    type: Date,
    default: Date.now,
  },

  // When it expires
  expiresAt: {
    type: Date,
    required: true,
  },

  // When it was released (if released)
  releasedAt: {
    type: Date,
    default: null,
  },
});

reservationSchema.index({ userId: 1, status: 1 });
reservationSchema.index({ slotId: 1, status: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
