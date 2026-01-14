// File: backend/models/VoiceRule.js

const mongoose = require('mongoose');

const voiceRuleSchema = mongoose.Schema({
    trigger_keyword: {
        type: String,
        required: true,
        unique: true
    }, // e.g., "Return Policy"
    response_text: {
        type: String,
        required: true
    }, // e.g., "You can return items within 7 days."

    intent: {
        type: String,
        enum: ['information', 'navigation', 'Action'],
        default: 'information'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('voiceRule', voiceRuleSchema);