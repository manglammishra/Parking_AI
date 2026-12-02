import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ParkingCircle, CheckCircle2, Lock, Zap } from 'lucide-react';
import TiltCard from './TiltCard';

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(value ?? 0);

  useEffect(() => {
    const target = Number(value ?? 0);
    const start = display;
    if (start === target) return;

    const duration = 400;
    const startTime = performance.now();

    let rafId;
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const current = Math.round(start + (target - start) * progress);
      setDisplay(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return <span>{display}</span>;
}

function CircularGauge({ percentage, color }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(Math.max(percentage, 0), 100) / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="rgba(184, 196, 194, 0.12)"
          strokeWidth="3.5"
        />
        <motion.circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
        />
      </svg>
      <span className="absolute font-mono text-[10px] font-semibold text-[#E8F5EE]">
        {Math.round(percentage)}%
      </span>
    </div>
  );
}

export default function StatsCards({ stats }) {
  if (!stats) return null;

  const total = stats.total || 24;
  const cards = [
    {
      key: 'total',
      label: 'Total Bays',
      sub: 'SECTOR CAPACITY',
      value: stats.total,
      pct: 100,
      color: '#B8C4C2',
      icon: ParkingCircle,
      border: 'border-[#064E3B] hover:border-[#B8C4C2]/50',
    },
    {
      key: 'available',
      label: 'Available',
      sub: 'READY FOR ALLOCATION',
      value: stats.available,
      pct: (stats.available / total) * 100,
      color: '#00E676',
      icon: CheckCircle2,
      border: 'border-[#00E676]/35 hover:border-[#00E676]/70',
    },
    {
      key: 'occupied',
      label: 'Occupied',
      sub: 'PHYSICAL PRESENCE',
      value: stats.occupied,
      pct: (stats.occupied / total) * 100,
      color: '#94A3B8',
      icon: Lock,
      border: 'border-[#064E3B] hover:border-[#94A3B8]/50',
    },
    {
      key: 'reserved',
      label: 'Reserved',
      sub: 'AGENT LOCKED',
      value: stats.reserved,
      pct: (stats.reserved / total) * 100,
      color: '#38BDF8',
      icon: Zap,
      border: 'border-sky-500/35 hover:border-sky-400/70',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map(({ key, label, sub, value, pct, color, icon: Icon, border }) => (
        <TiltCard key={key} maxTilt={3}>
          <div
            className={`bg-obsidian-glass border ${border} rounded-xl p-4 flex items-center justify-between gap-3 transition-colors shadow-[0_8px_24px_rgba(0,0,0,0.45)]`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className="w-3.5 h-3.5 shrink-0" style={{ color }} />
                <span className="font-mono text-[10px] tracking-wider uppercase text-[#B8C4C2]/80 truncate">
                  {label}
                </span>
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#E8F5EE]">
                <AnimatedNumber value={value} />
              </p>
              <p className="font-mono text-[9px] tracking-widest text-[#B8C4C2]/55 mt-0.5 truncate">
                {sub}
              </p>
            </div>

            <CircularGauge percentage={pct} color={color} />
          </div>
        </TiltCard>
      ))}
    </div>
  );
}
