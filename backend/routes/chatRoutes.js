const express = require('express');
const router = express.Router();
const { getChatHistory, getChatRooms, markMessagesRead } = require('../controllers/chatController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/rooms', protect, admin, getChatRooms);
router.get('/:room', protect, getChatHistory);
router.put('/:room/read', protect, markMessagesRead);

module.exports = router;
