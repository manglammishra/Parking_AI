import { motion, AnimatePresence } from 'framer-motion';
import { Ticket, Trash2, AlertTriangle, Car, Bike, Zap, Clock } from 'lucide-react';

const vehicleIcons = {
  car: Car,
  bike: Bike,
  ev: Zap,
};

export default function ReservationCard({ reservations, onRelease, onSimulateConflict }) {
  return (
    <div id="section-reservations" className="bg-obsidian-glass border border-[#064E3B] rounded-xl p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <Ticket className="w-4 h-4 text-sky-400" />
          <h2 className="font-display text-xs font-bold tracking-[0.15em] uppercase text-[#E8F5EE]">
            Active Bay Locks
          </h2>
        </div>
        <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300">
          {reservations.length} ACTIVE
        </span>
      </div>

      {reservations.length === 0 ? (
        <div className="py-6 text-center font-mono text-xs text-[#B8C4C2]/55 border border-dashed border-[#064E3B] rounded-xl">
          NO ACTIVE RESERVATIONS. COMMAND THE AI AGENT TO LOCK A BAY.
        </div>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence>
            {reservations.map((res) => {
              const Icon = vehicleIcons[res.vehicleType] || Car;
              return (
                <motion.div
                  key={res.reservationId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-[#050807]/85 border border-[#064E3B] hover:border-sky-400/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-sky-500/15 border border-sky-400/30 p-2.5 rounded-lg">
                      <Icon className="w-4 h-4 text-sky-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-bold text-[#E8F5EE]">
                          BAY {res.slotId}
                        </span>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#0C1511] border border-[#064E3B] text-[#B8C4C2]">
                          {res.reservationId}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[10px] text-[#B8C4C2]/70 mt-1">
                        <span className="uppercase text-[#00E676]">{res.vehicleType}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          EXPIRES {new Date(res.expiresAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSimulateConflict(res.slotId)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono uppercase rounded-lg bg-[#FF3344]/15 text-[#FF3344] border border-[#FF3344]/40 hover:bg-[#FF3344]/25 transition-colors cursor-pointer"
                      title="Simulate this reserved bay suddenly becoming occupied"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Simulate Conflict
                    </button>
                    <button
                      onClick={() => onRelease(res.reservationId)}
                      className="flex items-center gap-1 px-3 py-1.5 text-[11px] font-mono uppercase rounded-lg bg-[#0C1511] text-[#B8C4C2] border border-[#064E3B] hover:border-[#00E676]/50 hover:text-[#00E676] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Release
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
