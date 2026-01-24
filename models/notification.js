const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['donation_matched', 'request_fulfilled', 'review', 'payment'], required: true },
  title: String,
  message: String,
  relatedDonationId: mongoose.Schema.Types.ObjectId,
  relatedRequestId: mongoose.Schema.Types.ObjectId,
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } // 30 days
});

module.exports = mongoose.model('Notification', notificationSchema);
