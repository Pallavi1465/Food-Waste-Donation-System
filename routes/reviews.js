const express = require('express');
const router = express.Router();
const Review = require('../models/review');

router.post('/', async (req,res) => {
  const review = new Review(req.body);
  await review.save();
  res.send({ success: true, message: 'Review added' });
});

router.get('/:userId', async (req,res) => {
  const reviews = await Review.find({ user: req.params.userId });
  res.send(reviews);
});

module.exports = router;
