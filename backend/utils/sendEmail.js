const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, text, html }) => {
    const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    const info = await transporter.sendMail({
        from: `"Reliable Authentication" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html,
    });

    console.log('✅ Email sent to:', to, '| Message ID:', info.messageId);
    return info;
};

module.exports = sendEmail;
