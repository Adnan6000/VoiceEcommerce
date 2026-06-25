//File: backend/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto'); // Built-in Node module (Import crypto)

const userSchema = mongoose.Schema({
    name: {type: String, required: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    // gender: {type: String, enum: ['Male', 'Female'], required: true},
    isAdmin: {type: Boolean, required: true, default: false},
    voice_enabled: {type: Boolean, default: false},
    voice_speed: {type: Number, default: 1.0},
    saved_phonetic_address: {type: String, required: false, default: ""},
    // accessibility_mode: {type: Boolean, default: false}

    //--- NEW FIELDS ---
    phone: { type: String, default: '' },
    shippingAddress: { type: String, default: '' },
    isVerified: {
        type: Boolean,
        default: false
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    role: {
        type: String,
        default: 'customer'
    },
    isBlocked: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

userSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (entredPassword) {
    return await bcrypt.compare(entredPassword, this.password);
};

userSchema.methods.getResetPasswordToken = function () {
    // 1. Generate token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // 2. Hash it and set to resetPasswordToken field
    this.resetPasswordToken = crypto    
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

    // 3. Set expire ( 10 Minutes )
    this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    return resetToken; // Send unhashed token to user email
};

const User = mongoose.model('User', userSchema);

module.exports = User;