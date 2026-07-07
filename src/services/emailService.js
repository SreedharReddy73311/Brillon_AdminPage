const nodemailer = require('nodemailer');

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.ethereal.email';
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587');
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || '"Event Management System" <noreply@events.com>';

// For local development
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

let transporter = null;

if (SMTP_USER && SMTP_PASS) {
  // If using Gmail, it's safer to use the 'service' property
  if (SMTP_HOST.includes('gmail.com')) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      // This is the magic line that forces IPv4 and fixes the ENETUNREACH error on Render!
      family: 4 
    });
  } else {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  }
}

/**
 * Sends a welcome email containing account credentials and verification link.
 * @param {string} email - User's email ID
 * @param {string} name - User's name
 * @param {string} tempPassword - Generated temporary password
 * @param {string} verificationToken - Token for email verification
 */
const sendCredentialsEmail = async (email, name, tempPassword, verificationToken) => {
  const verifyUrl = `${FRONTEND_URL}/verify-email/${verificationToken}`;

  const mailOptions = {
    from: SMTP_FROM,
    to: email,
    subject: 'Your Account Credentials - Action Required',
    text: `Hello ${name},\n\nYour account has been created successfully.\n\nHere are your login credentials:\nEmail: ${email}\nTemporary Password: ${tempPassword}\n\nPlease verify your email first by visiting:\n${verifyUrl}\n\nAfter verification, please log in and change your password immediately.\n\nBest regards,\nEvent Management Team`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; line-height: 1.6;">
        <h2 style="color: #2c3e50;">Welcome to the System, ${name}!</h2>
        <p>Your account has been created by the administrator.</p>
        <p>Please use the credentials below to log in:</p>
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #3498db; max-width: 450px;">
          <table style="width: 100%;">
            <tr>
              <td style="padding: 5px 0; font-weight: bold; width: 150px;">Email ID:</td>
              <td style="padding: 5px 0;">${email}</td>
            </tr>
            <tr>
              <td style="padding: 5px 0; font-weight: bold;">Temporary Password:</td>
              <td style="padding: 5px 0; font-family: monospace; font-size: 15px; color: #e74c3c;">${tempPassword}</td>
            </tr>
          </table>
        </div>
        <p style="margin-top: 20px;"><strong>Action Required:</strong> You must verify your email address before logging in.</p>
        <a href="${verifyUrl}" style="display: inline-block; background-color: #3498db; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 10px;">Verify Email</a>
        
        <p style="color: #e67e22; font-weight: bold; margin-top: 20px;">Important: You will be prompted to change this temporary password upon your first login.</p>
        <br/>
        <p>Best regards,</p>
        <p><strong>Event Management Team</strong></p>
      </div>
    `,
  };

  if (transporter) {
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log(`✉️ Email sent successfully to ${email}. Message ID: ${info.messageId}`);
      return info;
    } catch (error) {
      console.error(`❌ Failed to send email via SMTP to ${email}:`, error.message);
      console.log(`✉️ [FALLBACK LOG] Email credentials details:\nTo: ${email}\nName: ${name}\nTemporary Password: ${tempPassword}\nVerification URL: ${verifyUrl}`);
      return null;
    }
  } else {
    console.log(`\n✉️ [MOCK EMAIL] No SMTP credentials configured. Printing credentials for ${name} (${email}):`);
    console.log(`--------------------------------------------------`);
    console.log(`To: ${email}`);
    console.log(`Subject: ${mailOptions.subject}`);
    console.log(`Temporary Password: ${tempPassword}`);
    console.log(`Verification URL: ${verifyUrl}`);
    console.log(`--------------------------------------------------\n`);
    return { mock: true, messageId: 'mock-id-' + Date.now() };
  }
};

/**
 * Broadcasts an email to all users when a new course is added.
 * @param {object} course - The newly created course object
 */
const sendNewCourseEmailNotification = async (course) => {
  try {
    const User = require('../models/User');
    const users = await User.find({}).select('email name');
    if (!users || users.length === 0) {
      console.log('No users found to broadcast course notification.');
      return;
    }

    const emails = users.map(u => u.email).filter(Boolean);
    if (emails.length === 0) return;

    const mailOptions = {
      from: SMTP_FROM,
      bcc: emails.join(','),
      subject: `New Course Released: ${course.name || course.title}`,
      text: `Hello,\n\nWe are excited to announce a new course on our platform: "${course.name || course.title}"!\n\nDescription: ${course.description || 'No description available.'}\n\nTo start learning, please log in to your account at ${FRONTEND_URL} and head over to the Courses section.\n\nBest regards,\nLMS Team`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; line-height: 1.6;">
          <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">New Course Available! 🎓</h2>
          <p>We are thrilled to let you know that a brand new course has just been published on LernX.</p>
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #3498db;">
            <h3 style="margin-top: 0; color: #2980b9;">${course.name || course.title}</h3>
            <p><strong>Description:</strong></p>
            <p>${course.description || 'Explore the newly added course materials and level up your skills today.'}</p>
          </div>
          <p>Ready to get started? Log in to your dashboard to begin learning:</p>
          <a href="${FRONTEND_URL}/courses" style="display: inline-block; background-color: #3498db; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 10px;">Start Learning Now</a>
          <br/><br/>
          <p>Best regards,</p>
          <p><strong>LMS Team</strong></p>
        </div>
      `
    };

    if (transporter) {
      const info = await transporter.sendMail(mailOptions);
      console.log(`✉️ New Course email broadcasted successfully to ${emails.length} users. Message ID: ${info.messageId}`);
      return info;
    } else {
      console.log(`✉️ [MOCK EMAIL] No SMTP credentials configured. Course broadcast printed to logs.`);
      return { mock: true };
    }
  } catch (error) {
    console.error('❌ Failed to broadcast new course email:', error.message);
  }
};

/**
 * Broadcasts an email to all users when a new event is added.
 * @param {object} event - The newly created event object
 */
const sendNewEventEmailNotification = async (event) => {
  try {
    const User = require('../models/User');
    const users = await User.find({}).select('email name');
    if (!users || users.length === 0) {
      console.log('No users found to broadcast event notification.');
      return;
    }

    const emails = users.map(u => u.email).filter(Boolean);
    if (emails.length === 0) return;

    const formattedDate = event.date ? new Date(event.date).toLocaleDateString() : 'To Be Announced';

    const mailOptions = {
      from: SMTP_FROM,
      bcc: emails.join(','),
      subject: `New Event Scheduled: ${event.title}`,
      text: `Hello,\n\nA new event has been scheduled on our platform: "${event.title}"!\n\nDate: ${formattedDate}\nDescription: ${event.description || 'No description available.'}\n\nTo view and register for this event, log in to your account at ${FRONTEND_URL} and visit the Events section.\n\nBest regards,\nEvent Management Team`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; line-height: 1.6;">
          <h2 style="color: #27ae60; border-bottom: 2px solid #2ecc71; padding-bottom: 10px;">New Event Scheduled! 🎉</h2>
          <p>We are excited to invite you to our newly scheduled event on LernX.</p>
          <div style="background-color: #f4fbf7; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #2ecc71;">
            <h3 style="margin-top: 0; color: #27ae60;">${event.title}</h3>
            <p><strong>Scheduled Date:</strong> ${formattedDate}</p>
            <p><strong>Description:</strong></p>
            <p>${event.description || 'Don\'t miss out on this event! Check details and secure your spot.'}</p>
          </div>
          <p>Sign up now to reserve your registry seat:</p>
          <a href="${FRONTEND_URL}/events" style="display: inline-block; background-color: #2ecc71; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 10px;">View & Register for Event</a>
          <br/><br/>
          <p>Best regards,</p>
          <p><strong>Event Management Team</strong></p>
        </div>
      `
    };

    if (transporter) {
      const info = await transporter.sendMail(mailOptions);
      console.log(`✉️ New Event email broadcasted successfully to ${emails.length} users. Message ID: ${info.messageId}`);
      return info;
    } else {
      console.log(`✉️ [MOCK EMAIL] No SMTP credentials configured. Event broadcast printed to logs.`);
      return { mock: true };
    }
  } catch (error) {
    console.error('❌ Failed to broadcast new event email:', error.message);
  }
};

module.exports = {
  sendCredentialsEmail,
  sendNewCourseEmailNotification,
  sendNewEventEmailNotification,
};
