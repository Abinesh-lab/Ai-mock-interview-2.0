const nodemailer = require('nodemailer');

const createTransporter = () => {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  if (!user || !pass) {
    throw new Error(
      'Email service is not configured. Please set SMTP_USER and SMTP_PASS in backend/.env.'
    );
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass,
    },
  });
};

const sendOtpEmail = async ({ to, otp, role }) => {
  const transporter = createTransporter();
  const fromEmail = (process.env.SMTP_USER || '').trim();
  const isReset = role === 'password-reset';
  const headingText = isReset
    ? 'Use the one-time verification code below to reset your MockPrep AI password:'
    : `Verify your ${role} account sign-up with the one-time code below:`;
  const subjectText = isReset
    ? `${otp} is your MockPrep AI password reset code`
    : `${otp} is your MockPrep AI verification code`;

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #111215; color: #F5F5F7; border-radius: 16px; border: 1px solid #272A30;">
      <h2 style="margin: 0 0 8px; color: #E8FF47;">MockPrep AI</h2>
      <p style="margin: 0 0 18px; color: #A1A5B0; font-size: 14px;">
        ${headingText}
      </p>
      <div style="padding: 16px; background: #181A20; border: 1px solid #B58CFF; border-radius: 12px; text-align: center; font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #E8FF47;">
        ${otp}
      </div>
      <p style="margin: 18px 0 0; color: #8E929F; font-size: 12px;">
        This code expires in 10 minutes. If you did not request this, you can safely ignore this email.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: `"MockPrep AI" <${fromEmail}>`,
    to,
    subject: subjectText,
    text: `Your MockPrep AI verification code is ${otp}. It expires in 10 minutes.`,
    html,
  });
};

module.exports = {
  sendOtpEmail,
};
