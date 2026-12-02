import { RotateCcw, Radio, Home, ShieldAlert } from 'lucide-react';

export default function Navbar({ onReset, onGoHome }) {
  return (
    <header className="sticky top-0 z-20 bg-[#050807]/90 backdrop-blur-md border-b border-[#064E3B]/70 px-4 sm:px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="md:hidden w-8 h-8 rounded-lg bg-[#0C1511] border border-[#00E676]/40 flex items-center justify-center">
          <ShieldAlert className="w-4 h-4 text-[#00E676]" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-sm sm:text-base font-bold tracking-[0.16em] uppercase text-[#E8F5EE]">
              PARKPILOT <span className="text-[#00E676]">AI</span>
            </h1>
            <span className="hidden sm:inline-block font-mono text-[10px] px-2 py-0.5 rounded bg-[#0C1511] border border-[#064E3B] text-[#00E676] tracking-wider">
              SECTOR-09
            </span>
          </div>
          <p className="font-mono text-[10px] text-[#B8C4C2]/70 tracking-wider uppercase">
            Autonomous Parking Command Center
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0C1511] border border-[#064E3B] font-mono text-[10px] text-[#B8C4C2]">
          <Radio className="w-3 h-3 text-[#00E676] animate-pulse" />
          <span>GEMINI AGENT ONLINE</span>
        </div>

        {onGoHome && (
          <button
            onClick={onGoHome}
            className="md:hidden flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-mono bg-[#0C1511] text-[#B8C4C2] rounded-lg border border-[#064E3B] hover:border-[#00E676]/50 transition-colors cursor-pointer"
            title="Return to Landing Page"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-display tracking-wider uppercase bg-[#0C1511] text-[#E8F5EE] rounded-lg hover:border-[#00E676]/60 hover:text-[#00E676] transition-all border border-[#064E3B] cursor-pointer"
          title="Reset parking data to initial 24-slot state"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </header>
  );
}
