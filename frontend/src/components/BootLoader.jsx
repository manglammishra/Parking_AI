import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

export default function BootLoader() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      className="fixed inset-0 z-50 bg-[#050807] flex flex-col items-center justify-center px-6"
    >
      <div className="absolute inset-0 bg-holo-grid opacity-40 pointer-events-none" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative flex flex-col items-center gap-5 max-w-sm w-full text-center"
      >
        <div className="relative w-16 h-16 rounded-2xl bg-[#0C1511] border border-[#00E676]/40 flex items-center justify-center shadow-[0_0_30px_rgba(0,230,118,0.2)]">
          <Shield className="w-8 h-8 text-[#00E676]" />
          <span className="absolute inset-0 rounded-2xl border border-[#00E676]/50 animate-pulse-ring" />
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-[#00E676]">
            CLASSIFIED // SECTOR-09
          </p>
          <h2 className="font-display text-lg font-bold tracking-widest uppercase text-[#E8F5EE]">
            INITIALIZING PARKPILOT GRID
          </h2>
        </div>

        <div className="w-full h-1 bg-[#0C1511] rounded-full overflow-hidden border border-[#064E3B]">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-gradient-to-r from-[#064E3B] via-[#00E676] to-[#B8C4C2]"
          />
        </div>

        <p className="font-mono text-[10px] text-[#B8C4C2]/70 tracking-wider uppercase">
          Syncing Autonomous Telemetry &amp; Gemini Core...
        </p>
      </motion.div>
    </motion.div>
  );
}
