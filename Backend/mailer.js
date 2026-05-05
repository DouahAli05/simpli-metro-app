const nodemailer = require('nodemailer');

const requiredEnvVars = ['SMTP_USER', 'SMTP_PASS'];
for (const name of requiredEnvVars) {
    if (!process.env[name]) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
}

const transport = nodemailer.createTransport({
    service: process.env.SMTP_SERVICE || 'Gmail',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

module.exports = transport;
