const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderId: { type: String, required: true }, // Razorpay order ID
  paymentId: { type: String }, // Razorpay payment ID
  amount: { type: Number, required: true }, // Amount in paise (100 paise = 1 rupee)
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['pending', 'success', 'failed', 'cancelled'], default: 'pending' },
  donationType: { type: String, enum: ['monetary', 'material'], default: 'monetary' },
  description: String,
  razorpaySignature: String,
  createdAt: { type: Date, default: Date.now },
  completedAt: Date
});

module.exports = mongoose.model('Payment', paymentSchema);
