import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  ShieldCheck,
  Zap,
  ChevronDown,
  Activity,
  Lock,
  Radio,
} from 'lucide-react';
import PortalCanvas from '../components/PortalCanvas';
import TiltCard from '../components/TiltCard';

const PILLARS = [
  {
    code: 'SYS // 01',
    title: 'OBSERVE & REASON',
    icon: Cpu,
    description:
      'Gemini function calling interprets natural language directives, inspects live sector telemetry, and selects validated backend tools.',
  },
  {
    code: 'SYS // 02',
    title: 'ATOMIC EXECUTION',
    icon: ShieldCheck,
    description:
      'Every slot reservation executes atomically in MongoDB, preventing double-booking across cars, bikes, and EV charging bays.',
  },
  {
    code: 'SYS // 03',
    title: 'AUTONOMOUS ADAPTATION',
    icon: Zap,
    description:
      'When an unexpected occupancy conflict breaches an active bay, the agent detects the anomaly and reallocates to the nearest compatible slot.',
  },
];

export default function LandingPage({ onEnterCommandCenter, stats }) {
  const scrollToSpecs = () => {
    document.getElementById('system-architecture')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#050807] text-[#E8F5EE] relative overflow-x-hidden">
      {/* ─── Hero Section ────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col justify-between px-6 py-8 overflow-hidden">
        <PortalCanvas />

        {/* Atmospheric Vignette + Holo Grid */}
        <div className="absolute inset-0 bg-holo-grid opacity-30 pointer-events-none" />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, transparent 15%, rgba(5, 8, 7, 0.72) 65%, #050807 100%)',
          }}
        />

        {/* Top Classified Header */}
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-20 max-w-7xl w-full mx-auto flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0C1511] border border-[#00E676]/40 flex items-center justify-center shadow-[0_0_20px_rgba(0,230,118,0.18)]">
              <Lock className="w-4 h-4 text-[#00E676]" />
            </div>
            <div>
              <p className="font-display text-xs font-bold tracking-[0.22em] uppercase text-[#E8F5EE]">
                PARKPILOT // AI
              </p>
              <p className="font-mono text-[10px] text-[#B8C4C2]/70 tracking-widest uppercase">
                DOOMSDAY COMMAND PROTOCOL
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-4 font-mono text-[11px] text-[#B8C4C2]">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C1511]/90 border border-[#064E3B]">
              <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse" />
              GRID ONLINE
            </span>
            {stats && (
              <span className="px-3 py-1 rounded-full bg-[#0C1511]/90 border border-[#064E3B] text-[#00E676]">
                {stats.available}/{stats.total} BAYS OPEN
              </span>
            )}
          </div>
        </motion.header>

        {/* Center Hero Title & CTA */}
        <div className="relative z-20 max-w-5xl mx-auto text-center my-auto py-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1511]/90 border border-[#00E676]/35 mb-7 shadow-[0_0_25px_rgba(0,230,118,0.12)]"
          >
            <Radio className="w-3.5 h-3.5 text-[#00E676] animate-pulse" />
            <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#B8C4C2]">
              CLASSIFIED // AUTONOMOUS MULTIVERSAL PARKING CORE
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 28, letterSpacing: '0.18em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.08em' }}
            transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-wider text-metallic-3d leading-none mb-6"
          >
            PARKPILOT AI
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="max-w-2xl mx-auto text-sm sm:text-base text-[#B8C4C2] leading-relaxed mb-10"
          >
            A tactical, Gemini-powered autonomous command center. Issue natural language
            directives to monitor 24 live bays, execute atomic reservations, and neutralize
            slot conflicts through self-healing reallocation.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.55 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onEnterCommandCenter}
              className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-[#00E676] text-[#050807] font-display text-xs sm:text-sm font-bold tracking-[0.16em] uppercase shadow-[0_0_35px_rgba(0,230,118,0.35)] hover:shadow-[0_0_50px_rgba(0,230,118,0.6)] hover:bg-[#19ff8c] transition-all cursor-pointer"
            >
              <span className="absolute inset-0 rounded-xl border border-[#00E676] animate-pulse-ring pointer-events-none" />
              Enter Command Center
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={scrollToSpecs}
              className="inline-flex items-center gap-2 px-6 py-4 rounded-xl bg-[#0C1511]/85 border border-[#B8C4C2]/25 text-[#E8F5EE] font-display text-xs tracking-[0.15em] uppercase hover:border-[#00E676]/60 hover:text-[#00E676] transition-all cursor-pointer"
            >
              System Architecture
              <ChevronDown className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Bottom Telemetry Strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.75 }}
          className="relative z-20 max-w-5xl w-full mx-auto grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#064E3B]/60 font-mono text-[11px]"
        >
          <div className="flex items-center gap-2 text-[#B8C4C2]">
            <Activity className="w-3.5 h-3.5 text-[#00E676]" />
            <span>24 MONITORED BAYS</span>
          </div>
          <div className="text-[#B8C4C2]">ENGINE: GEMINI FUNCTION CALLING</div>
          <div className="text-[#B8C4C2]">STORAGE: MONGODB ATOMIC</div>
          <div className="text-[#00E676] sm:text-right">STATUS: OPERATIONAL</div>
        </motion.div>
      </section>

      {/* ─── Scroll-Triggered Architecture Section ───────────── */}
      <section
        id="system-architecture"
        className="relative z-20 max-w-7xl mx-auto px-6 py-24 border-t border-[#064E3B]/40"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <p className="font-mono text-[11px] tracking-[0.25em] uppercase text-[#00E676] mb-2">
            DIRECTIVE ARCHITECTURE
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-wider text-[#E8F5EE] mb-4">
            NOT A CHATBOT. AN AUTONOMOUS AGENT.
          </h2>
          <p className="text-sm text-[#B8C4C2]">
            Every instruction passes through an Observe → Understand → Decide → Act → Verify →
            Adapt loop backed by real database mutations.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.code}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.12 }}
              >
                <TiltCard className="h-full">
                  <div className="relative h-full bg-obsidian-glass border border-[#064E3B] hover:border-[#00E676]/60 rounded-2xl p-6 overflow-hidden transition-colors shadow-[0_12px_35px_rgba(0,0,0,0.5)]">
                    {/* Subtle animated scanline */}
                    <div className="absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-[#00E676]/10 to-transparent animate-scanline pointer-events-none" />

                    <div className="flex items-center justify-between mb-5">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-[#00E676] px-2.5 py-1 rounded bg-[#064E3B]/40 border border-[#00E676]/30">
                        {pillar.code}
                      </span>
                      <div className="p-2.5 rounded-xl bg-[#050807] border border-[#064E3B]">
                        <Icon className="w-5 h-5 text-[#00E676]" />
                      </div>
                    </div>

                    <h3 className="font-display text-base font-bold uppercase tracking-wider text-[#E8F5EE] mb-2.5">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#B8C4C2] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-14 text-center"
        >
          <button
            onClick={onEnterCommandCenter}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#0C1511] border border-[#00E676]/50 text-[#00E676] font-display text-xs font-bold tracking-[0.16em] uppercase hover:bg-[#00E676] hover:text-[#050807] transition-all cursor-pointer shadow-[0_0_25px_rgba(0,230,118,0.18)]"
          >
            Launch Tactical Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      </section>
    </div>
  );
}
