const mongoose = require('mongoose');

const announcementSchema = mongoose.Schema({
    text: {
        type: String,
        required: true
    },
    link: {
        type: String,
        default: ''
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Announcement', announcementSchema);
