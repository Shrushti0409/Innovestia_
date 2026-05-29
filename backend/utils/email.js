import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const user = process.env.EMAIL_USER;
const pass = process.env.EMAIL_PASS;

if (!user || !pass) {
  console.warn('EMAIL_USER or EMAIL_PASS not set in .env. Emails will fail.');
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user,
    pass,
  },
});

/**
 * Send an email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text content
 * @param {string} options.html - HTML content
 */
export async function sendEmail({ to, subject, text, html }) {
  console.log(`🌐 [Email Utility] Preparing to send email to: ${to} | Subject: ${subject}`);
  const mailOptions = {
    from: `"Innovestia" <${user}>`,
    to,
    subject,
    text,
    html,
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log(`✅ [Email Utility] Email sent successfully to ${to}. Response: ${result.response}`);
    return result;
  } catch (error) {
    console.error(`❌ [Email Utility] Error sending email to ${to}:`, error.message);
    throw error;
  }
}

export default sendEmail;
