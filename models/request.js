const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  need: { type: String, required: true }, // "FoodType | Quantity"
  ngo: { type: String, default: "" },
  status: { type: String, default: 'open' }, // open, completed
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Request', requestSchema);
