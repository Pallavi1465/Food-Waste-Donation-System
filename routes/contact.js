const express = require('express');
const router = express.Router();

// In-memory storage for contact messages (can be replaced with database later)
let contactMessages = [];

// POST /api/contact - Submit contact form
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Create contact message object
    const contactMessage = {
      id: Date.now(),
      name,
      email,
      subject,
      message,
      status: 'new',
      createdAt: new Date()
    };

    // Store in memory (in production, save to database)
    contactMessages.push(contactMessage);

    // Log to console for debugging
    console.log('New Contact Message:', contactMessage);

    res.status(201).json({
      success: true,
      message: 'Message received successfully',
      data: contactMessage
    });
  } catch (error) {
    console.error('Error submitting contact form:', error);
    res.status(500).json({ error: 'Failed to submit contact form' });
  }
});

// GET /api/contact - Get all contact messages (for admin purposes)
router.get('/', async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: contactMessages
    });
  } catch (error) {
    console.error('Error fetching contact messages:', error);
    res.status(500).json({ error: 'Failed to fetch contact messages' });
  }
});

module.exports = router;
