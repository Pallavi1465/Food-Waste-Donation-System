const nodemailer = require('nodemailer');

// Configure email service (using Gmail or SMTP)
// For production, use environment variables for credentials
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// Send email when donation is matched
async function sendDonationMatchedEmail(donor) {
  const mailOptions = {
    from: process.env.EMAIL_USER || 'noreply@foodshare.com',
    to: donor.email,
    subject: '🎉 Your Food Donation Has Been Matched!',
    html: `
      <div style="font-family: Poppins, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #F9F5F0;">
        <h2 style="color: #5A9690; text-align: center;">Your Donation Has Been Matched! 🍲</h2>
        <p style="color: #333; font-size: 16px;">
          Hi <strong>${donor.name}</strong>,
        </p>
        <p style="color: #555; font-size: 14px; line-height: 1.8;">
          Great news! Your food donation has been matched with a recipient organization. 
          A volunteer will contact you shortly to coordinate the pickup.
        </p>
        <div style="background: linear-gradient(135deg, #5A9690, #3d6b64); padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <p style="color: white; font-size: 18px; font-weight: bold;">Thank you for making a difference! 💚</p>
        </div>
        <p style="color: #666; font-size: 13px;">
          Best regards,<br>
          <strong>FoodShare Team</strong>
        </p>
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">
          © 2025 FoodShare | Fighting hunger, reducing waste
        </p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✓ Email sent to ${donor.email}`);
  } catch (error) {
    console.error(`✗ Failed to send email to ${donor.email}:`, error.message);
  }
}

// Send email when request is fulfilled
async function sendRequestFulfilledEmail(recipient) {
  const mailOptions = {
    from: process.env.EMAIL_USER || 'noreply@foodshare.com',
    to: recipient.email,
    subject: '✅ Your Food Request Has Been Fulfilled!',
    html: `
      <div style="font-family: Poppins, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #F9F5F0;">
        <h2 style="color: #5A9690; text-align: center;">Your Request Has Been Fulfilled! 🎉</h2>
        <p style="color: #333; font-size: 16px;">
          Hi <strong>${recipient.name}</strong>,
        </p>
        <p style="color: #555; font-size: 14px; line-height: 1.8;">
          Your food request has been approved and matched with a generous donor. 
          Food will be delivered to your location soon. Thank you for using FoodShare!
        </p>
        <div style="background: linear-gradient(135deg, #5A9690, #3d6b64); padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <p style="color: white; font-size: 18px; font-weight: bold;">Community Cares 💚</p>
        </div>
        <p style="color: #666; font-size: 13px;">
          Best regards,<br>
          <strong>FoodShare Team</strong>
        </p>
        <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">
          © 2025 FoodShare | Fighting hunger, reducing waste
        </p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✓ Email sent to ${recipient.email}`);
  } catch (error) {
    console.error(`✗ Failed to send email to ${recipient.email}:`, error.message);
  }
}

// Send review notification email
async function sendReviewNotificationEmail(recipientEmail, reviewerName, rating) {
  const mailOptions = {
    from: process.env.EMAIL_USER || 'noreply@foodshare.com',
    to: recipientEmail,
    subject: `⭐ You received a ${rating}-star review on FoodShare!`,
    html: `
      <div style="font-family: Poppins, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #F9F5F0;">
        <h2 style="color: #5A9690; text-align: center;">New Review Received! ⭐</h2>
        <p style="color: #555; font-size: 14px; line-height: 1.8;">
          <strong>${reviewerName}</strong> left you a <strong>${rating}-star</strong> review on FoodShare.
        </p>
        <p style="color: #666; font-size: 13px;">
          Visit your profile to see the full review and respond.
        </p>
        <p style="color: #666; font-size: 13px;">
          Best regards,<br>
          <strong>FoodShare Team</strong>
        </p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error(`Failed to send review notification:`, error.message);
  }
}

module.exports = {
  sendDonationMatchedEmail,
  sendRequestFulfilledEmail,
  sendReviewNotificationEmail
};
