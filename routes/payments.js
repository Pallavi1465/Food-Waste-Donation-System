const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');

let razorpay = null;
if (process.env.RAZORPAY_KEY && process.env.RAZORPAY_SECRET) {
  try {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY,
      key_secret: process.env.RAZORPAY_SECRET
    });
  } catch (e) {
    console.warn("Razorpay init failed:", e.message);
  }
} else {
  console.warn("Razorpay keys missing. Payment routes will not work.");
}

router.post('/createOrder', async (req, res) => {
  if (!razorpay) {
    return res.status(500).json({ error: "Payment system not configured" });
  }
  try {
    const options = { amount: req.body.amount * 100, currency: "INR" };
    const order = await razorpay.orders.create(options);
    res.send(order);
  } catch (e) {
    res.status(500).send(e);
  }
});

module.exports = router;
