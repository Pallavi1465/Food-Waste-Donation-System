const express = require("express");
const router = express.Router();
const Donation = require("../models/donation");

// Create a new donation
router.post("/", async (req, res) => {
  try {
    const { name, phone, food, quantity, address } = req.body || {};

    if (!name || !phone || !food || !quantity || !address) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const donation = new Donation({
      name,
      phone,
      food,
      quantity,
      address,
      status: "pending"
    });

    await donation.save();
    res.status(201).json({ message: "Donation saved", donation });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error while saving donation" });
  }
});

// GET all donations (Needed for Admin Panel)
router.get("/", async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) {
    console.error("Error fetching donations:", err);
    res.status(500).json({ error: "Error fetching donations" });
  }
});

// GET donations by email (for Donor History)
router.get("/my-donations", async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: "Email required" });

    const donations = await Donation.find({ email: email }).sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) {
    res.status(500).json({ error: "Error fetching history" });
  }
});

router.get('/match/:type', async (req, res) => {
  try {
    const donations = await Donation.find({
      foodType: req.params.type,
      status: "available"
    });

    res.json(donations);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.put('/accept/:id', async (req, res) => {
  try {
    const donation = await Donation.findByIdAndUpdate(
      req.params.id,
      { status: "accepted" },
      { new: true }
    );

    res.json({ message: "Donation accepted", donation });
  } catch (err) {
    res.status(500).json({ error: "Error updating status" });
  }
});

// NEW: Claim route for Feed mechanism
router.put('/:id/claim', async (req, res) => {
  try {
    // In a real app, you'd get receiverId from req.user._id (via auth middleware)
    // Here we will just mark it as claimed
    const { receiverName, receiverPhone, receiverAddress } = req.body;

    const donation = await Donation.findByIdAndUpdate(
      req.params.id,
      {
        status: "claimed",
        receiverName,
        receiverPhone,
        receiverAddress
      },
      { new: true }
    );

    if (!donation) return res.status(404).json({ error: "Donation not found" });

    res.json({ message: "Donation claimed successfully", donation });
  } catch (err) {
    res.status(500).json({ error: "Error claiming donation" });
  }
});

module.exports = router;
