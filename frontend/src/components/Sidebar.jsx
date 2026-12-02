import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Bot,
  Terminal,
  Ticket,
  Home,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Command Grid', icon: LayoutGrid },
  { id: 'agent', label: 'AI Terminal', icon: Bot },
  { id: 'reservations', label: 'Active Bays', icon: Ticket },
  { id: 'logs', label: 'Audit Logs', icon: Terminal },
];

export default function Sidebar({ activeSection, onSelectSection, onGoHome, onReset }) {
  const [collapsed, setCollapsed] = useState(true);

  const handleNavClick = (id) => {
    onSelectSection(id);
    if (id === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 68 : 210 }}
      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      className="hidden md:flex flex-col justify-between bg-[#050807]/95 border-r border-[#064E3B]/70 sticky top-0 h-screen z-30 shrink-0 select-none"
    >
      <div>
        {/* Brand Emblem */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#064E3B]/60">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-[#0C1511] border border-[#00E676]/40 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(0,230,118,0.18)]">
              <Shield className="w-4 h-4 text-[#00E676]" />
            </div>
            {!collapsed && (
              <span className="font-display text-xs font-bold tracking-[0.18em] uppercase text-[#E8F5EE] whitespace-nowrap">
                PARKPILOT
              </span>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-2.5 space-y-1.5 mt-2">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                onClick={() => handleNavClick(id)}
                title={collapsed ? label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#00E676]/15 text-[#00E676] border border-[#00E676]/40 shadow-[0_0_16px_rgba(0,230,118,0.12)]'
                    : 'text-[#B8C4C2]/80 hover:text-[#E8F5EE] hover:bg-[#0C1511] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && (
                  <span className="font-display text-[11px] tracking-wider uppercase whitespace-nowrap">
                    {label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls */}
      <div className="p-2.5 space-y-1.5 border-t border-[#064E3B]/60">
        <button
          onClick={onGoHome}
          title={collapsed ? 'Portal Landing' : undefined}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-[#B8C4C2]/80 hover:text-[#00E676] hover:bg-[#0C1511] transition-colors cursor-pointer"
        >
          <Home className="w-4 h-4 shrink-0" />
          {!collapsed && (
            <span className="font-display text-[11px] tracking-wider uppercase whitespace-nowrap">
              Portal Home
            </span>
          )}
        </button>

        <button
          onClick={onReset}
          title={collapsed ? 'Reset Grid' : undefined}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-[#B8C4C2]/80 hover:text-[#FF3344] hover:bg-[#FF3344]/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          {!collapsed && (
            <span className="font-display text-[11px] tracking-wider uppercase whitespace-nowrap">
              Reset Grid
            </span>
          )}
        </button>

        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="w-full flex items-center justify-center py-2 rounded-xl text-[#B8C4C2]/70 hover:text-[#00E676] hover:bg-[#0C1511] transition-colors cursor-pointer"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </motion.aside>
  );
}
