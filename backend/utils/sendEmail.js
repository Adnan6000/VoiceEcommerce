// File: backend/utils/sendEmail.js

const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // 1. Create Transporter (Use Gmail or a fake tester like Mailtrap)
    // For FYP, Mailtrap is best because Gmail blocks unsecured apps.
    // OR use a Gmail App Paassword if you knwo how to generate one.
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        auth: {
            user: process.env.SMTP_EMAIL, // Put your gmail in .env
            pass: process.env.SMTP_PASSWORD // Put your App Password in .env
        }
});

// 2. Define Email Options
const message = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: `<div style="padding: 20px; font-family: sans-serif;"
                <h2>${options.subject}</h2>
                <p>${options.message.replace(/\n/g, '<br>')}</p>
                <br><p>Regards, <br> Voice Store Team</p>
            </div>` // Basic HTML body
};

// 3. Send
await transporter.sendMail(message);
};

module.exports = sendEmail;