import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import BootLoader from './components/BootLoader';
import AmbientGlow from './components/AmbientGlow';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import { getParkingStats } from './services/api';

function App() {
  const [booting, setBooting] = useState(true);
  const [view, setView] = useState('landing'); // 'landing' | 'dashboard'
  const [heroStats, setHeroStats] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 1100);
    getParkingStats()
      .then((res) => setHeroStats(res.data?.data || null))
      .catch(() => {});
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#050807] text-[#E8F5EE] relative">
      <AmbientGlow />

      <AnimatePresence mode="wait">
        {booting && <BootLoader key="bootloader" />}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === 'landing' ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.35 }}
          >
            <LandingPage
              stats={heroStats}
              onEnterCommandCenter={() => {
                setView('dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Dashboard
              onGoHome={() => {
                setView('landing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
