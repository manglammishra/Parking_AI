/**
 * Seed Script — Generates 24 virtual parking slots
 * 
 * Layout:
 *   Row A (A1-A6): Cars — closest to entrance (10-60m)
 *   Row B (B1-B6): Cars — mid distance (70-120m)
 *   Row C (C1-C6): Bikes — compact area (15-50m)
 *   Row D (D1-D6): Mixed — D1-D3 are EV charging, D4-D6 are cars (80-150m)
 * 
 * Initial state: ~6 slots start as "occupied" to make the demo realistic
 * 
 * Run: npm run seed
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const ParkingSlot = require('../models/ParkingSlot');

dotenv.config();

const parkingSlots = [
  // ─── Row A: Cars (Near Entrance) ─────────────────────
  { slotId: 'A1', vehicleType: 'car',  distance: 10,  chargingAvailable: false, status: 'available' },
  { slotId: 'A2', vehicleType: 'car',  distance: 20,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'A3', vehicleType: 'car',  distance: 30,  chargingAvailable: false, status: 'available' },
  { slotId: 'A4', vehicleType: 'car',  distance: 40,  chargingAvailable: false, status: 'available' },
  { slotId: 'A5', vehicleType: 'car',  distance: 50,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'A6', vehicleType: 'car',  distance: 60,  chargingAvailable: false, status: 'available' },

  // ─── Row B: Cars (Mid Distance) ──────────────────────
  { slotId: 'B1', vehicleType: 'car',  distance: 70,  chargingAvailable: false, status: 'available' },
  { slotId: 'B2', vehicleType: 'car',  distance: 80,  chargingAvailable: false, status: 'available' },
  { slotId: 'B3', vehicleType: 'car',  distance: 90,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'B4', vehicleType: 'car',  distance: 100, chargingAvailable: false, status: 'available' },
  { slotId: 'B5', vehicleType: 'car',  distance: 110, chargingAvailable: false, status: 'available' },
  { slotId: 'B6', vehicleType: 'car',  distance: 120, chargingAvailable: false, status: 'available' },

  // ─── Row C: Bikes (Compact Area) ─────────────────────
  { slotId: 'C1', vehicleType: 'bike', distance: 15,  chargingAvailable: false, status: 'available' },
  { slotId: 'C2', vehicleType: 'bike', distance: 25,  chargingAvailable: false, status: 'occupied'  },
  { slotId: 'C3', vehicleType: 'bike', distance: 30,  chargingAvailable: false, status: 'available' },
  { slotId: 'C4', vehicleType: 'bike', distance: 35,  chargingAvailable: false, status: 'available' },
  { slotId: 'C5', vehicleType: 'bike', distance: 40,  chargingAvailable: false, status: 'available' },
  { slotId: 'C6', vehicleType: 'bike', distance: 50,  chargingAvailable: false, status: 'occupied'  },

  // ─── Row D: EV + Cars (Far Section) ──────────────────
  { slotId: 'D1', vehicleType: 'ev',   distance: 80,  chargingAvailable: true,  status: 'available' },
  { slotId: 'D2', vehicleType: 'ev',   distance: 100, chargingAvailable: true,  status: 'available' },
  { slotId: 'D3', vehicleType: 'ev',   distance: 120, chargingAvailable: true,  status: 'occupied'  },
  { slotId: 'D4', vehicleType: 'car',  distance: 130, chargingAvailable: false, status: 'available' },
  { slotId: 'D5', vehicleType: 'car',  distance: 140, chargingAvailable: false, status: 'available' },
  { slotId: 'D6', vehicleType: 'car',  distance: 150, chargingAvailable: false, status: 'available' },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await ParkingSlot.deleteMany({});
    console.log('🗑️  Cleared existing parking slots');

    // Insert all 24 slots
    const result = await ParkingSlot.insertMany(parkingSlots);
    console.log(`🅿️  Seeded ${result.length} parking slots\n`);

    // Print summary
    const summary = {
      total: result.length,
      available: result.filter(s => s.status === 'available').length,
      occupied: result.filter(s => s.status === 'occupied').length,
      cars: result.filter(s => s.vehicleType === 'car').length,
      bikes: result.filter(s => s.vehicleType === 'bike').length,
      ev: result.filter(s => s.vehicleType === 'ev').length,
    };

    console.log('📊 Summary:');
    console.log(`   Total: ${summary.total} slots`);
    console.log(`   Available: ${summary.available} | Occupied: ${summary.occupied}`);
    console.log(`   Cars: ${summary.cars} | Bikes: ${summary.bikes} | EV: ${summary.ev}`);
    console.log('\n✅ Seed complete!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
