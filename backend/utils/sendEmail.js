const nodemailer = require('nodemailer');

// Gmail transporter - used locally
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
  try {
    // On Render - use Resend via HTTPS (Gmail SMTP is blocked on Render)
    if (process.env.RESEND_API_KEY) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'MyOne LMS <onboarding@resend.dev>',
          to: [email],
          subject: 'Your 2FA Login Code',
          text: `Your verification code is: ${otp}. It will expire in 10 minutes.`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('Resend error:', data);
        throw new Error('Could not send authentication email');
      }

      console.log(`OTP email sent to ${email}`);
      return;
    }

    // Locally - use Gmail like before
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your 2FA Login Code',
      text: `Your verification code is: ${otp}. It will expire in 10 minutes.`
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${email}`);
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Could not send authentication email');
  }
};

module.exports = sendOTPEmail;