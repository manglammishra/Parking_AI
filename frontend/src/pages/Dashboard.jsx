import { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatsCards from '../components/StatsCards';
import TelemetryChart from '../components/TelemetryChart';
import ParkingGrid from '../components/ParkingGrid';
import AgentChat from '../components/AgentChat';
import AgentLogs from '../components/AgentLogs';
import ReservationCard from '../components/ReservationCard';
import {
  getAllSlots,
  getParkingStats,
  getActiveReservations,
  getAgentLogs,
  sendAgentMessage,
  releaseReservation,
  simulateOccupancy,
  default as API,
} from '../services/api';

const INITIAL_MESSAGES = [
  {
    role: 'assistant',
    text: 'DOOMSDAY PARKING CORE ONLINE. Issue a directive — I will inspect live bay telemetry, select the optimal compatible slot, and lock it atomically.',
  },
];

export default function Dashboard({ onGoHome }) {
  const [slots, setSlots] = useState([]);
  const [stats, setStats] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [logs, setLogs] = useState([]);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');

  const fetchDashboardData = useCallback(async () => {
    try {
      const [slotsRes, statsRes, resRes, logsRes] = await Promise.all([
        getAllSlots(),
        getParkingStats(),
        getActiveReservations(),
        getAgentLogs(30),
      ]);
      setSlots(slotsRes.data.data || []);
      setStats(statsRes.data.data || null);
      setReservations(resRes.data.data || []);
      setLogs(logsRes.data.data || []);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Unable to connect to backend server. Make sure the backend is running on port 5001.');
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  const handleSendMessage = async (text) => {
    setMessages((prev) => [...prev, { role: 'user', text }]);
    setIsLoading(true);
    setError(null);

    try {
      const res = await sendAgentMessage(text, 'user1');
      const reply = res.data?.data?.reply || 'Directive executed.';
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      await fetchDashboardData();
    } catch (err) {
      const errMsg = err.response?.data?.error || 'Failed to communicate with AI agent.';
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Error: ${errMsg}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReleaseReservation = async (reservationId) => {
    try {
      await releaseReservation(reservationId);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Released reservation ${reservationId}. The parking bay is now available.`,
        },
      ]);
      await fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to release reservation.');
    }
  };

  const handleSimulateOccupancy = async (slotId, newStatus) => {
    try {
      const res = await simulateOccupancy(slotId, newStatus);
      const reallocation = res.data?.data?.reallocation;

      if (reallocation) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            isAutonomous: true,
            text: reallocation.notification,
          },
        ]);
      }

      await fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to simulate slot change.');
    }
  };

  const handleSimulateConflict = async (slotId) => {
    await handleSimulateOccupancy(slotId, 'occupied');
  };

  const handleReset = async () => {
    try {
      await API.post('/parking/reset');
      setMessages(INITIAL_MESSAGES);
      await fetchDashboardData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset parking data.');
    }
  };

  return (
    <div className="min-h-screen bg-[#050807] text-[#E8F5EE] flex relative">
      <div className="fixed inset-0 bg-holo-grid opacity-25 pointer-events-none" />

      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onGoHome={onGoHome}
        onReset={handleReset}
      />

      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Navbar onReset={handleReset} onGoHome={onGoHome} />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
          {error && (
            <div className="bg-[#FF3344]/15 border border-[#FF3344]/40 text-[#E8F5EE] px-4 py-2.5 rounded-xl font-mono text-xs flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="text-[#FF3344] hover:underline ml-4 cursor-pointer"
              >
                DISMISS
              </button>
            </div>
          )}

          <StatsCards stats={stats} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Tactical Bay Matrix + Telemetry + Active Reservations */}
            <div className="lg:col-span-7 space-y-5">
              <ParkingGrid slots={slots} onSimulate={handleSimulateOccupancy} />
              <TelemetryChart slots={slots} stats={stats} />
              <ReservationCard
                reservations={reservations}
                onRelease={handleReleaseReservation}
                onSimulateConflict={handleSimulateConflict}
              />
            </div>

            {/* Right Column: Doomsday AI Terminal + Audit Logs */}
            <div className="lg:col-span-5 space-y-5">
              <AgentChat
                messages={messages}
                isLoading={isLoading}
                onSendMessage={handleSendMessage}
              />
              <AgentLogs logs={logs} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
