const mongoose = require('mongoose');

const agentLogSchema = new mongoose.Schema({
  // What the agent did: "tool_call", "tool_result", "decision", "error", "reallocation"
  action: {
    type: String,
    required: true,
  },

  // Which tool was called (if applicable)
  toolName: {
    type: String,
    default: null,
  },

  // Which user triggered this action
  userId: {
    type: String,
    default: null,
  },

  // Which slot was involved (if applicable)
  slotId: {
    type: String,
    default: null,
  },

  // Brief summary of what the agent decided and why
  decisionSummary: {
    type: String,
    required: true,
  },

  // Whether the action succeeded or failed
  status: {
    type: String,
    required: true,
    enum: ['success', 'failed', 'pending'],
    default: 'success',
  },

  // When this happened
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Most recent logs first
agentLogSchema.index({ timestamp: -1 });

module.exports = mongoose.model('AgentLog', agentLogSchema);
