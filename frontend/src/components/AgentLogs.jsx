import { Terminal, CheckCircle2, XCircle, Clock, Wrench } from 'lucide-react';

export default function AgentLogs({ logs }) {
  return (
    <div
      id="section-logs"
      className="bg-obsidian-glass border border-[#064E3B] rounded-xl p-4 flex flex-col h-[340px]"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#00E676]" />
          <h2 className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[#E8F5EE]">
            Agent Audit Feed
          </h2>
        </div>
        <span className="font-mono text-[10px] text-[#B8C4C2]/70">{logs.length} EVENTS</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {logs.length === 0 ? (
          <div className="h-full flex items-center justify-center font-mono text-xs text-[#B8C4C2]/45">
            AWAITING TELEMETRY. ISSUE A DIRECTIVE TO LOG TOOL CALLS.
          </div>
        ) : (
          logs.map((log, index) => {
            const isSuccess = log.status === 'success';
            const isFailed = log.status === 'failed';

            return (
              <div
                key={log._id || index}
                className="bg-[#050807]/85 border border-[#064E3B]/70 rounded-lg p-2.5 text-xs flex items-start gap-2.5"
              >
                <div className="mt-0.5 shrink-0">
                  {isSuccess ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00E676]" />
                  ) : isFailed ? (
                    <XCircle className="w-3.5 h-3.5 text-[#FF3344]" />
                  ) : (
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#0C1511] border border-[#064E3B] text-[#B8C4C2]">
                      {log.action}
                    </span>
                    {log.toolName && (
                      <span className="flex items-center gap-1 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#00E676]/15 text-[#00E676] border border-[#00E676]/30">
                        <Wrench className="w-2.5 h-2.5" />
                        {log.toolName}
                      </span>
                    )}
                    {log.slotId && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/30">
                        {log.slotId}
                      </span>
                    )}
                  </div>
                  <p className="text-[#E8F5EE]/90 text-[11px] break-words">
                    {log.decisionSummary}
                  </p>
                  {log.timestamp && (
                    <p className="font-mono text-[9px] text-[#B8C4C2]/50 mt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
