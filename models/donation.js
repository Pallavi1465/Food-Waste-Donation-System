const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String }, // Optional, useful if user not logged in
  phone: { type: String, required: true },
  food: { type: String, required: true }, // Food Name
  quantity: { type: String, required: true },
  address: { type: String, required: true },

  // New Fields for AI and Claiming
  image: { type: String }, // Path to uploaded image
  aiCheck: { type: String, default: "Pending" }, // "Safe", "Unsafe", "Manual Check"

  status: {
    type: String,
    enum: ["available", "claimed", "completed"],
    default: "available"
  },

  donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  // Delivery Details
  receiverName: { type: String },
  receiverPhone: { type: String },
  receiverAddress: { type: String },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Donation", donationSchema);
