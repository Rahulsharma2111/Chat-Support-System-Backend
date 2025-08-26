const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

// Generate a JWT token for testing
router.post('/token', (req, res) => {
  const { userId } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }
  
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

module.exports = router;