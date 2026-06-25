const mongoose = require('mongoose');

const bannerSchema = mongoose.Schema({
    imageUrl: {
        type: String,
        required: false
    },
    videoUrl: {
        type: String,
        required: false,
        default: ''
    },
    title: {
        type: String,
        required: true
    },
    subtitle: {
        type: String
    },
    ctaText: {
        type: String,
        default: 'Shop Now'
    },
    ctaLink: {
        type: String,
        default: '/?search='
    },
    displayOrder: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Banner', bannerSchema);
