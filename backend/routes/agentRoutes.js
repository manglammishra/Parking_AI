const express = require('express');
const router = express.Router();
const { chat, getAgentLogs } = require('../controllers/agentController');

router.post('/chat', chat);        // AI agent conversation
router.get('/logs', getAgentLogs); // Agent activity logs

module.exports = router;
