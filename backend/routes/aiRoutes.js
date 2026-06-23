const express = require('express');
const router = express.Router();
const { processVoiceCommand } = require('../controllers/aiController');

// We removed 'protect' here so guests can use voice search too!
router.post('/command', processVoiceCommand);

module.exports = router;