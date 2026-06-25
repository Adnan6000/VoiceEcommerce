// File: backend/utils/sendEmail.js
const nodemailer = require('nodemailer');

let _transporter = null;

function getTransporter() {
    if (_transporter) return _transporter;

    const smtpEmail = process.env.SMTP_EMAIL;
    const smtpPassword = process.env.SMTP_PASSWORD;

    if (!smtpEmail || !smtpPassword) {
        console.warn('⚠️ SMTP_EMAIL or SMTP_PASSWORD not configured. Emails will be logged but not sent.');
        return null;
    }

    _transporter = nodemailer.createTransport({
        service: process.env.SMTP_SERVICE || 'gmail',
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: smtpEmail,
            pass: smtpPassword
        },
        tls: {
            rejectUnauthorized: false
        }
    });

    return _transporter;
}

const sendEmail = async (options) => {
    const transporter = getTransporter();

    if (!transporter) {
        console.log(`📧 [DEV MODE] Email would be sent to: ${options.email}`);
        console.log(`   Subject: ${options.subject}`);
        console.log(`   Message preview: ${options.message?.substring(0, 100)}...`);
        return { success: true, messageId: 'dev-mode-no-smtp', devMode: true };
    }

    try {
        const fromName = process.env.FROM_NAME || 'VocoMart';
        const fromEmail = process.env.FROM_EMAIL || process.env.SMTP_EMAIL;

        const message = {
            from: `${fromName} <${fromEmail}>`,
            to: options.email,
            subject: options.subject,
            text: options.message,
            html: `
                <div style="max-width: 600px; margin: 0 auto; font-family: 'Segoe UI', Arial, sans-serif; background: #f8f9fa; padding: 20px; border-radius: 8px;">
                    <div style="background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                        <div style="border-left: 4px solid #0F5132; padding-left: 16px; margin-bottom: 20px;">
                            <h2 style="color: #2D2D2D; margin: 0 0 10px 0; font-size: 24px;">${options.subject}</h2>
                        </div>
                        <div style="color: #475569; line-height: 1.6; font-size: 14px;">
                            ${(options.message || '').replace(/\n/g, '<br>')}
                        </div>
                        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 30px 0;">
                        <div style="color: #8A8A8A; font-size: 12px; text-align: center;">
                            <p style="margin: 0;">Best regards,<br><strong>VocoMart Support Team</strong></p>
                            <p style="margin: 10px 0 0 0; font-size: 11px;">© ${new Date().getFullYear()} VocoMart. All rights reserved.</p>
                        </div>
                    </div>
                </div>
            `
        };

        const info = await transporter.sendMail(message);
        console.log(`✅ Email sent successfully to ${options.email}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Email sending failed:', error.message);
        // Reset transporter on auth errors so it retries with fresh config
        if (error.code === 'EAUTH' || error.responseCode === 535) {
            _transporter = null;
        }
        throw error;
    }
};

module.exports = sendEmail;