const mongoose = require('mongoose');

const chatMessageSchema = mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Can be a User (customer) or Admin/Seller
        required: true
    },
    receiver: { // If null/empty, it implies it's meant for 'Admin Support' queue
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    message: {
        type: String,
        required: true
    },
    isRead: {
        type: Boolean,
        default: false
    },
    room: { // Identifier to group messages, e.g., 'support_userId'
        type: String,
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
