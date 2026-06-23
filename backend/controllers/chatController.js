const ChatMessage = require('../models/ChatMessage');
const asyncHandler = require('express-async-handler');

// @desc    Get chat history for a specific room
// @route   GET /api/chat/:room
// @access  Private
const getChatHistory = asyncHandler(async (req, res) => {
    const { room } = req.params;
    
    // IDOR / BOLA Prevention check
    // Chat rooms are normally named "support_<userId>" or "admin" or similar.
    // If the room name contains a user ID, verify it matches req.user._id unless the requester is an admin.
    if (!req.user.isAdmin) {
        const roomUserId = room.replace('support_', '');
        if (roomUserId !== req.user._id.toString()) {
            res.status(403);
            throw new Error('Not authorized to access this chat history');
        }
    }

    const messages = await ChatMessage.find({ room })
        .populate('sender', 'name email isAdmin')
        .populate('receiver', 'name email isAdmin')
        .sort({ createdAt: 1 });
    
    res.json(messages);
});

// @desc    Get all chat rooms (for admin)
// @route   GET /api/chat/rooms
// @access  Private/Admin
const getChatRooms = asyncHandler(async (req, res) => {
    // Find unique rooms
    const rooms = await ChatMessage.distinct('room');
    
    // For each room, get the latest message to show in the list
    const roomDetails = await Promise.all(rooms.map(async (room) => {
        const latestMessage = await ChatMessage.findOne({ room })
            .sort({ createdAt: -1 })
            .populate('sender', 'name email')
            .populate('receiver', 'name email');
        
        // Count unread messages (where admin is receiver or receiver is null)
        const unreadCount = await ChatMessage.countDocuments({ 
            room, 
            isRead: false,
            $or: [{ receiver: req.user._id }, { receiver: null }]
        });
            
        return {
            room,
            latestMessage,
            unreadCount
        };
    }));
    
    // Sort by latest message date descending
    roomDetails.sort((a, b) => {
        if (!a.latestMessage) return 1;
        if (!b.latestMessage) return -1;
        return new Date(b.latestMessage.createdAt) - new Date(a.latestMessage.createdAt);
    });
    
    res.json(roomDetails);
});

// @desc    Mark messages as read in a room
// @route   PUT /api/chat/:room/read
// @access  Private
const markMessagesRead = asyncHandler(async (req, res) => {
    const { room } = req.params;
    
    // IDOR / BOLA Prevention check
    if (!req.user.isAdmin) {
        const roomUserId = room.replace('support_', '');
        if (roomUserId !== req.user._id.toString()) {
            res.status(403);
            throw new Error('Not authorized to modify this chat');
        }
    }
    
    await ChatMessage.updateMany(
        { 
            room, 
            isRead: false,
            sender: { $ne: req.user._id } // Don't mark our own messages as read here, just in case
        },
        { $set: { isRead: true } }
    );
    
    res.json({ message: 'Messages marked as read' });
});

module.exports = {
    getChatHistory,
    getChatRooms,
    markMessagesRead
};
