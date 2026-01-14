//File: backend/utils/generateToken.js
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    //This creates the "Wristband" using the User's ID and a Secret Key
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d', // The wristband is valid for 30 days
    });
};

module.exports = generateToken;
