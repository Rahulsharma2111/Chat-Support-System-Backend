const logger = require('../utils/logger');

const sessions = new Map();
const agents = [
  { id: 'agent1', name: 'Agent John', activeSessions: 0 },
  { id: 'agent2', name: 'Agent Sarah', activeSessions: 0 },
  { id: 'agent3', name: 'Agent Mike', activeSessions: 0 }
];

// Assign an agent with the least active sessions
function assignAgent() {
  let minSessions = Infinity;
  let selectedAgent = null;
  
  for (const agent of agents) {
    if (agent.activeSessions < minSessions && agent.activeSessions < 2) {
      minSessions = agent.activeSessions;
      selectedAgent = agent;
    }
  }
  
  if (selectedAgent) {
    selectedAgent.activeSessions++;
    return selectedAgent.id;
  }
  
  return null; // No available agents
}

function createSession(sessionId, userId) {
  const agentId = assignAgent();
  
  if (!agentId) {
    throw new Error('No agents available');
  }
  
  const session = {
    id: sessionId,
    userId,
    agentId,
    status: 'active',
    createdAt: new Date().toISOString()
  };
  
  sessions.set(sessionId, session);
  return session;
}

function getSession(sessionId) {
  return sessions.get(sessionId);
}

function endSession(sessionId) {
  const session = sessions.get(sessionId);
  if (session) {
    session.status = 'ended';
    
    const agent = agents.find(a => a.id === session.agentId);
    if (agent && agent.activeSessions > 0) {
      agent.activeSessions--;
    }
    
    sessions.set(sessionId, session);
    return true;
  }
  return false;
}

module.exports = {
  createSession,
  getSession,
  endSession,
  sessions
};