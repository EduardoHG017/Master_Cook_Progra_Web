const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  // Send email verification
  async sendVerificationEmail(email, token) {
    try {
      const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
      
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Verify your email - Mastercook Academy',
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">🍳 Mastercook Academy</h1>
              <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Cooking Excellence Awaits</p>
            </div>
            
            <div style="background: #ffffff; padding: 40px; border-left: 4px solid #667eea;">
              <h2 style="color: #333; margin: 0 0 20px 0;">Welcome to Mastercook Academy!</h2>
              <p style="color: #666; line-height: 1.6; margin: 0 0 20px 0;">
                Thank you for joining our culinary community. To complete your registration and start your cooking journey, please verify your email address by clicking the button below.
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${verificationUrl}" style="background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                  Verify Email Address
                </a>
              </div>
              
              <p style="color: #999; font-size: 14px; margin: 20px 0 0 0;">
                If the button doesn't work, copy and paste this link into your browser:<br>
                <a href="${verificationUrl}" style="color: #667eea;">${verificationUrl}</a>
              </p>
              
              <p style="color: #999; font-size: 14px; margin: 20px 0 0 0;">
                If you didn't create an account, please ignore this email.
              </p>
            </div>
            
            <div style="background: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 14px; margin: 0;">
                © 2024 Mastercook Academy. All rights reserved.
              </p>
            </div>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Verification email sent to ${email}`);
    } catch (error) {
      console.error('Error sending verification email:', error);
      throw error;
    }
  }

  // Send password reset email
  async sendPasswordResetEmail(email, token) {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
      
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Reset your password - Mastercook Academy',
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">🍳 Mastercook Academy</h1>
              <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Password Reset Request</p>
            </div>
            
            <div style="background: #ffffff; padding: 40px; border-left: 4px solid #667eea;">
              <h2 style="color: #333; margin: 0 0 20px 0;">Reset Your Password</h2>
              <p style="color: #666; line-height: 1.6; margin: 0 0 20px 0;">
                We received a request to reset your password for your Mastercook Academy account. Click the button below to create a new password.
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" style="background: #dc3545; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                  Reset Password
                </a>
              </div>
              
              <p style="color: #999; font-size: 14px; margin: 20px 0 0 0;">
                This link will expire in 1 hour for security reasons.
              </p>
              
              <p style="color: #999; font-size: 14px; margin: 20px 0 0 0;">
                If the button doesn't work, copy and paste this link into your browser:<br>
                <a href="${resetUrl}" style="color: #667eea;">${resetUrl}</a>
              </p>
              
              <p style="color: #999; font-size: 14px; margin: 20px 0 0 0;">
                If you didn't request a password reset, please ignore this email. Your password will remain unchanged.
              </p>
            </div>
            
            <div style="background: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 14px; margin: 0;">
                © 2024 Mastercook Academy. All rights reserved.
              </p>
            </div>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Password reset email sent to ${email}`);
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw error;
    }
  }

  // Send welcome email
  async sendWelcomeEmail(email, firstName) {
    try {
      const loginUrl = `${process.env.FRONTEND_URL}/login`;
      
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Welcome to Mastercook Academy! 🍳',
        html: `
          <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">🍳 Mastercook Academy</h1>
              <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Welcome to the Kitchen!</p>
            </div>
            
            <div style="background: #ffffff; padding: 40px; border-left: 4px solid #667eea;">
              <h2 style="color: #333; margin: 0 0 20px 0;">Welcome, ${firstName}! 👋</h2>
              <p style="color: #666; line-height: 1.6; margin: 0 0 20px 0;">
                Your email has been verified successfully! You're now ready to embark on an exciting culinary journey with Mastercook Academy.
              </p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #333; margin: 0 0 15px 0;">What's next?</h3>
                <ul style="color: #666; line-height: 1.8; margin: 0; padding-left: 20px;">
                  <li>Explore our diverse range of cooking workshops</li>
                  <li>Book your first cooking class</li>
                  <li>Connect with expert chefs and instructors</li>
                  <li>Join our vibrant cooking community</li>
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${loginUrl}" style="background: #28a745; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                  Start Cooking!
                </a>
              </div>
              
              <p style="color: #666; line-height: 1.6; margin: 20px 0 0 0;">
                If you have any questions or need assistance, don't hesitate to contact our support team.
              </p>
            </div>
            
            <div style="background: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 14px; margin: 0;">
                Happy cooking!<br>
                The Mastercook Academy Team
              </p>
            </div>
          </div>
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Welcome email sent to ${email}`);
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw error;
    }
  }
}

module.exports = new EmailService();