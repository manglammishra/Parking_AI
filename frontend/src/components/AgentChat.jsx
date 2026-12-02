import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles, Loader2, ShieldAlert } from 'lucide-react';

const QUICK_PROMPTS = [
  'Find the nearest parking slot for my car',
  'Reserve a parking space for my bike',
  'Find an available EV charging slot',
  'How many parking spaces are available?',
  'Release my current parking reservation',
];

export default function AgentChat({ onSendMessage, isLoading, messages }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleQuickPrompt = (prompt) => {
    if (isLoading) return;
    onSendMessage(prompt);
  };

  return (
    <div
      id="section-agent"
      className="bg-obsidian-glass border border-[#064E3B] rounded-xl flex flex-col h-[520px] overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#064E3B]/80 flex items-center justify-between bg-[#050807]/60">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#00E676]/15 border border-[#00E676]/40 p-1.5 rounded-lg">
            <Bot className="w-4 h-4 text-[#00E676]" />
          </div>
          <div>
            <h2 className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[#E8F5EE]">
              Doomsday AI Terminal
            </h2>
            <p className="font-mono text-[10px] text-[#B8C4C2]/65">
              Natural Language Tool Execution Core
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1 font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-[#00E676]/15 text-[#00E676] border border-[#00E676]/35">
          <Sparkles className="w-2.5 h-2.5" />
          TOOLS ARMED
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role !== 'user' && (
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                  msg.isAutonomous
                    ? 'bg-[#FF3344]/15 border-[#FF3344]/40 text-[#FF3344]'
                    : 'bg-[#00E676]/15 border-[#00E676]/40 text-[#00E676]'
                }`}
              >
                {msg.isAutonomous ? <ShieldAlert className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
            )}

            <div
              className={`max-w-[84%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-[#064E3B] border border-[#00E676]/40 text-[#E8F5EE] rounded-br-sm'
                  : msg.isAutonomous
                  ? 'bg-[#FF3344]/10 border border-[#FF3344]/40 text-[#E8F5EE] rounded-bl-sm'
                  : 'bg-[#050807]/90 border border-[#064E3B] text-[#E8F5EE] rounded-bl-sm'
              }`}
            >
              {msg.isAutonomous && (
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#FF3344] mb-1">
                  AUTONOMOUS REALLOCATION ALERT
                </p>
              )}
              {msg.text}
            </div>

            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-[#0C1511] border border-[#B8C4C2]/30 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4 text-[#B8C4C2]" />
              </div>
            )}
          </motion.div>
        ))}

        {isLoading && (
          <div className="flex gap-2.5 justify-start">
            <div className="w-7 h-7 rounded-lg bg-[#00E676]/15 border border-[#00E676]/40 text-[#00E676] flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-[#050807]/90 border border-[#064E3B] rounded-xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-2 font-mono text-[11px] text-[#00E676]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ANALYZING &amp; EXECUTING TOOLS...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-3 py-2 border-t border-[#064E3B]/70 flex gap-1.5 overflow-x-auto bg-[#050807]/50">
        {QUICK_PROMPTS.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleQuickPrompt(prompt)}
            disabled={isLoading}
            className="shrink-0 font-mono text-[10px] px-2.5 py-1 rounded-full bg-[#0C1511] hover:border-[#00E676]/60 hover:text-[#00E676] text-[#B8C4C2] border border-[#064E3B] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-[#064E3B]/80 flex gap-2 bg-[#050807]/70"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Issue directive (e.g., Reserve nearest car bay)..."
          disabled={isLoading}
          className="flex-1 bg-[#0C1511] border border-[#064E3B] rounded-lg px-3 py-2 text-xs sm:text-sm text-[#E8F5EE] placeholder-[#B8C4C2]/45 focus:outline-none focus:border-[#00E676] disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="relative bg-[#00E676] hover:bg-[#19ff8c] disabled:opacity-45 disabled:hover:bg-[#00E676] text-[#050807] px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 font-display text-xs font-bold cursor-pointer shadow-[0_0_18px_rgba(0,230,118,0.25)]"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
