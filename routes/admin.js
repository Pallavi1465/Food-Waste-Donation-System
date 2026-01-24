const express = require('express');
const router = express.Router();
const Donation = require('../models/donation');
const Request = require('../models/request');

router.get('/stats', async (req, res) => {
  try {
    const totalDonations = await Donation.countDocuments().exec();
    const pendingDonations = await Donation.countDocuments({ status: 'pending' }).exec();
    const totalRequests = await Request.countDocuments().exec();

    res.json({ totalDonations, pendingDonations, totalRequests });
  } catch (err) {
    console.error('Error getting stats:', err);
    res.status(500).json({ error: 'Failed to retrieve stats' });
  }
});

router.delete('/clear', async (req, res) => {
  try {
    await Donation.deleteMany({});
    await Request.deleteMany({});
    res.json({ message: 'All data cleared successfully from the database.' });
  } catch (err) {
    console.error('Error clearing data:', err);
    res.status(500).json({ error: 'Failed to clear data' });
  }
});

module.exports = router;
