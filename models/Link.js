const mongoose = require('mongoose');

const LinkSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, index: true },
  targetUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  totalClicks: { type: Number, default: 0 },
  lastClicked: { type: Date, default: null }
});

module.exports = mongoose.model('Link', LinkSchema);
