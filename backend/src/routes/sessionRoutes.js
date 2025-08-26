const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { createSession, getSession } = require('../services/sessionService');
const logger = require('../utils/logger');

const router = express.Router();

// Start a new chat session
router.post('/start', (req, res) => {
  try {
    const sessionId = uuidv4();
    const userId = req.user.userId;
    
    const session = createSession(sessionId, userId);
    logger.info('New chat session created', { sessionId, userId });
    
    res.status(201).json({
      sessionId: session.id,
      agentId: session.agentId,
      message: 'Chat session started successfully'
    });
  } catch (error) {
    logger.error('Error creating session', { error: error.message });
    res.status(500).json({ error: 'Failed to create chat session' });
  }
});

// Get session details
router.get('/:sessionId', (req, res) => {
  try {
    const session = getSession(req.params.sessionId);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    // Check if user has access to this session
    if (session.userId !== req.user.userId && session.agentId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(session);
  } catch (error) {
    logger.error('Error retrieving session', { error: error.message });
    res.status(500).json({ error: 'Failed to retrieve session' });
  }
});

module.exports = router;