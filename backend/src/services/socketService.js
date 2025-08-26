const { addMessage } = require('./messageService');
const { getSession, endSession } = require('./sessionService');
const logger = require('../utils/logger');

function setupSocket(io) {
  io.on('connection', (socket) => {
    logger.info('User connected', { socketId: socket.id });
    
    // Join a session 
    socket.on('join_session', (data) => {
      const { sessionId, userId } = data;
      const session = getSession(sessionId);
      
      if (session && (session.userId === userId || session.agentId === userId)) {
        socket.join(sessionId);
        logger.info('User joined session', { sessionId, userId, socketId: socket.id });
        
        // Notify others in the room
        socket.to(sessionId).emit('user_joined', { userId });
      } else {
        socket.emit('error', { message: 'Cannot join session' });
        logger.warn('Failed to join session', { sessionId, userId });
      }
    });
    
    // Handle messages
    socket.on('send_message', (data) => {
      const { sessionId, senderId, content } = data;
      const session = getSession(sessionId);
      
      if (session && (session.userId === senderId || session.agentId === senderId)) {
        const message = addMessage(sessionId, senderId, content);
        
        // Broadcast in the session room including sender
        io.to(sessionId).emit('new_message', message);
        logger.info('Message sent', { sessionId, senderId });
      } else {
        socket.emit('error', { message: 'Cannot send message to this session' });
        logger.warn('Failed to send message', { sessionId, senderId });
      }
    });
    
    // End a session
    socket.on('end_session', (data) => {
      const { sessionId, userId } = data;
      const session = getSession(sessionId);
      
      if (session && (session.userId === userId || session.agentId === userId)) {
        if (endSession(sessionId)) {
          io.to(sessionId).emit('session_ended', { sessionId });
          logger.info('Session ended', { sessionId, userId });
        }
      } else {
        socket.emit('error', { message: 'Cannot end session' });
        logger.warn('Failed to end session', { sessionId, userId });
      }
    });
    
    socket.on('disconnect', () => {
      logger.info('User disconnected', { socketId: socket.id });
    });
  });
}

module.exports = { setupSocket }; 