import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';

export default function TelemetryChart({ slots, stats }) {
  if (!slots || slots.length === 0 || !stats) return null;

  const zones = [
    { prefix: 'A', label: 'ZONE A (CAR-NEAR)' },
    { prefix: 'B', label: 'ZONE B (CAR-MID)' },
    { prefix: 'C', label: 'ZONE C (BIKE)' },
    { prefix: 'D', label: 'ZONE D (EV/CAR)' },
  ].map((z) => {
    const zoneSlots = slots.filter((s) => s.slotId.startsWith(z.prefix));
    const total = zoneSlots.length || 1;
    const available = zoneSlots.filter((s) => s.status === 'available').length;
    const reserved = zoneSlots.filter((s) => s.status === 'reserved').length;
    const occupied = zoneSlots.filter((s) => s.status === 'occupied').length;
    return { ...z, total, available, reserved, occupied };
  });

  const byType = stats.byType || {
    car: { total: 15, available: 0 },
    bike: { total: 6, available: 0 },
    ev: { total: 3, available: 0 },
  };

  return (
    <div className="bg-obsidian-glass border border-[#064E3B] rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#00E676]" />
          <h2 className="font-display text-xs font-bold tracking-[0.15em] uppercase text-[#E8F5EE]">
            Sector Telemetry
          </h2>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] text-[#B8C4C2]">
          <span>CAR: {byType.car.available}/{byType.car.total}</span>
          <span>BIKE: {byType.bike.available}/{byType.bike.total}</span>
          <span className="text-[#00E676]">EV: {byType.ev.available}/{byType.ev.total}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {zones.map((z) => {
          const availPct = (z.available / z.total) * 100;
          const resPct = (z.reserved / z.total) * 100;
          const occPct = (z.occupied / z.total) * 100;

          return (
            <div
              key={z.prefix}
              className="bg-[#050807]/80 border border-[#064E3B]/70 rounded-lg p-3 space-y-2"
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-[#E8F5EE]">{z.label}</span>
                <span className="text-[#00E676]">
                  {z.available} OPEN / {z.total}
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-[#0C1511] overflow-hidden flex border border-[#064E3B]/50">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${availPct}%` }}
                  transition={{ duration: 0.5 }}
                  className="bg-[#00E676] h-full"
                  title={`Available: ${z.available}`}
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${resPct}%` }}
                  transition={{ duration: 0.5 }}
                  className="bg-sky-400 h-full"
                  title={`Reserved: ${z.reserved}`}
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${occPct}%` }}
                  transition={{ duration: 0.5 }}
                  className="bg-slate-600 h-full"
                  title={`Occupied: ${z.occupied}`}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
