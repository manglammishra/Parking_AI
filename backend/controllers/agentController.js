const { processAgentMessage } = require('../services/agentService');
const parkingService = require('../services/parkingService');

// POST /api/agent/chat — AI Agent conversation endpoint
const chat = async (req, res, next) => {
  try {
    const { message, userId = 'user1' } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, error: 'message is required' });
    }

    // Run the full agent loop: message → Gemini → tools → response
    const result = await processAgentMessage(message, userId);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/agent/logs — Get agent activity logs
const getAgentLogs = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const logs = await parkingService.getAgentLogs(limit);
    res.json({ success: true, data: logs, count: logs.length });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  chat,
  getAgentLogs,
};
