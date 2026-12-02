import { Grid3x3 } from 'lucide-react';
import ParkingSlot from './ParkingSlot';

const rows = [
  { label: 'ROW A — CARS (NEAR ENTRANCE)', prefix: 'A', color: 'text-[#00E676]' },
  { label: 'ROW B — CARS (MID SECTOR)', prefix: 'B', color: 'text-sky-400' },
  { label: 'ROW C — BIKES (COMPACT BAY)', prefix: 'C', color: 'text-[#B8C4C2]' },
  { label: 'ROW D — EV CHARGING & CARS', prefix: 'D', color: 'text-amber-300' },
];

export default function ParkingGrid({ slots, onSimulate }) {
  if (!slots || slots.length === 0) {
    return (
      <div className="bg-obsidian-glass border border-[#064E3B] rounded-xl p-8 text-center font-mono text-xs text-[#B8C4C2]/60">
        SYNCHRONIZING SECTOR BAYS...
      </div>
    );
  }

  return (
    <div className="relative bg-obsidian-glass border border-[#064E3B] rounded-xl p-4 sm:p-5 space-y-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Grid3x3 className="w-4 h-4 text-[#00E676]" />
          <h2 className="font-display text-xs font-bold tracking-[0.15em] uppercase text-[#E8F5EE]">
            Tactical Bay Matrix
          </h2>
        </div>

        <div className="flex gap-3 font-mono text-[10px] text-[#B8C4C2]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#00E676]" /> Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-500" /> Occupied
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-400" /> Reserved
          </span>
        </div>
      </div>

      <div className="space-y-3.5">
        {rows.map(({ label, prefix, color }) => {
          const rowSlots = slots.filter((s) => s.slotId.startsWith(prefix));
          return (
            <div key={prefix}>
              <p className={`font-mono text-[10px] tracking-[0.16em] uppercase ${color} mb-2`}>
                {label}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {rowSlots.map((slot) => (
                  <ParkingSlot key={slot.slotId} slot={slot} onSimulate={onSimulate} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <p className="font-mono text-[10px] text-[#B8C4C2]/55 text-center pt-1 tracking-wider uppercase">
        Click any bay to simulate live occupancy or conflict events
      </p>
    </div>
  );
}
