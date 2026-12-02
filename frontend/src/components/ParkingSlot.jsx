import { motion } from 'framer-motion';
import { Car, Bike, Zap } from 'lucide-react';

const vehicleIcons = {
  car: Car,
  bike: Bike,
  ev: Zap,
};

const statusStyles = {
  available: {
    bg: 'bg-[#00E676]/10 border-[#00E676]/40 hover:bg-[#00E676]/20 hover:border-[#00E676]/80 shadow-[0_0_14px_rgba(0,230,118,0.08)]',
    dot: 'bg-[#00E676] shadow-[0_0_8px_#00E676]',
    textColor: 'text-[#00E676]',
  },
  occupied: {
    bg: 'bg-[#0C1511]/60 border-slate-700/70 opacity-65 hover:opacity-90',
    dot: 'bg-slate-500',
    textColor: 'text-slate-400',
  },
  reserved: {
    bg: 'bg-sky-500/15 border-sky-400/50 hover:bg-sky-500/25 shadow-[0_0_14px_rgba(56,189,248,0.12)]',
    dot: 'bg-sky-400 shadow-[0_0_8px_#38BDF8]',
    textColor: 'text-sky-400',
  },
};

export default function ParkingSlot({ slot, onSimulate }) {
  const style = statusStyles[slot.status] || statusStyles.occupied;
  const VehicleIcon = vehicleIcons[slot.vehicleType] || Car;

  return (
    <motion.button
      type="button"
      whileHover={{ y: -2, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => {
        if (slot.status === 'available') {
          onSimulate(slot.slotId, 'occupied');
        } else if (slot.status === 'occupied') {
          onSimulate(slot.slotId, 'available');
        } else if (slot.status === 'reserved') {
          onSimulate(slot.slotId, 'occupied');
        }
      }}
      title={
        slot.status === 'available'
          ? 'Click to simulate occupancy'
          : slot.status === 'occupied'
          ? 'Click to free this bay'
          : `Reserved by ${slot.reservedBy} — click to simulate conflict`
      }
      className={`relative text-left border rounded-xl p-2.5 sm:p-3 transition-colors cursor-pointer ${style.bg}`}
    >
      {/* Status pulse dot */}
      <span className={`absolute top-2 right-2 w-2 h-2 rounded-full ${style.dot}`} />

      {/* Slot ID */}
      <p className="font-display text-xs sm:text-sm font-bold text-[#E8F5EE] mb-1">
        {slot.slotId}
      </p>

      {/* Vehicle icon */}
      <VehicleIcon className={`w-4 h-4 sm:w-5 sm:h-5 mb-1 ${style.textColor}`} />

      {/* Distance */}
      <p className="font-mono text-[10px] text-[#B8C4C2]/70">{slot.distance}m</p>

      {/* EV charging indicator */}
      {slot.chargingAvailable && (
        <span className="absolute bottom-1.5 right-1.5" title="EV Charging Available">
          <Zap className="w-3 h-3 text-[#00E676]" />
        </span>
      )}
    </motion.button>
  );
}
