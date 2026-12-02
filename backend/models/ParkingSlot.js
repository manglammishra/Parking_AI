const mongoose = require('mongoose');

const parkingSlotSchema = new mongoose.Schema({
  // Slot identifier like "A1", "B3", "C6"
  slotId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },

  // What type of vehicle this slot supports
  vehicleType: {
    type: String,
    required: true,
    enum: ['car', 'bike', 'ev'],
  },

  // Current status of the slot
  status: {
    type: String,
    required: true,
    enum: ['available', 'occupied', 'reserved'],
    default: 'available',
  },

  // Distance from entrance in meters (used by AI for "nearest" queries)
  distance: {
    type: Number,
    required: true,
    min: 0,
  },

  // Whether EV charging is available at this slot
  chargingAvailable: {
    type: Boolean,
    default: false,
  },

  // User ID who reserved this slot (null if not reserved)
  reservedBy: {
    type: String,
    default: null,
  },

  // When the reservation expires
  reservationExpiresAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true, // adds createdAt and updatedAt automatically
});

// Index for fast queries the AI agent will make frequently
parkingSlotSchema.index({ vehicleType: 1, status: 1 });
parkingSlotSchema.index({ status: 1 });

module.exports = mongoose.model('ParkingSlot', parkingSlotSchema);
