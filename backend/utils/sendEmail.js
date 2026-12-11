const nodemailer = require('nodemailer');
const axios = require('axios'); // Added for Brevo API

// --- LOCAL DEVELOPMENT CONFIGURATION (Nodemailer/Gmail) ---
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

const sendOTPEmail = async (email, otp) => {
  // --- PRODUCTION CONFIGURATION (Brevo API) ---
  // We check for BREVO_API_KEY. If it exists, we use the Brevo API.
  if (process.env.BREVO_API_KEY) {
    try {
      const BREVO_SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL || process.env.EMAIL_USER;
      
      if (!BREVO_SENDER_EMAIL) {
        throw new Error('BREVO_SENDER_EMAIL must be configured in production');
      }

      await axios.post('https://api.brevo.com/v3/smtp/email', {
        sender: { 
          name: 'LearnHub LMS', 
          email: BREVO_SENDER_EMAIL 
        },
        to: [{ email: email }],
        subject: 'Your 2FA Login Code',
        htmlContent: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Welcome to LearnHub LMS</h2>
            <p>Your verification code is:</p>
            <h1 style="color: #06b6d4; letter-spacing: 5px;">${otp}</h1>
            <p>This code will expire in 10 minutes.</p>
          </div>
        `
      }, {
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json'
        }
      });

      console.log(`✅ OTP email sent to ${email} via Brevo API (Production)`);
      return; // Exit function so it doesn't run the Nodemailer block
    } catch (error) {
      console.error('❌ Error sending email via Brevo API:', error.response?.data || error.message);
      throw new Error('Could not send authentication email');
    }
  }

  // --- LOCAL FALLBACK (Original Nodemailer Logic) ---
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    throw new Error('EMAIL_USER and EMAIL_APP_PASSWORD must be configured for local development');
  }

  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your 2FA Login Code',
      text: `Your verification code is: ${otp}. It will expire in 10 minutes.`
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${email} via Nodemailer (Local)`);
  } catch (error) {
    console.error('Error sending OTP email locally:', error);
    throw new Error('Could not send authentication email');
  }
};

module.exports = sendOTPEmail;