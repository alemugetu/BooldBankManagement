const mongoose = require('mongoose');

// Define the schema for a Donation
const donationSchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
  packNo: { type: String, required: true },
  bloodPressure: { type: String, required: true },
  volume: { type: Number, required: true },
  screenBy: { type: String, required: true }, // Username of the nurse/employee
  donationDate: { type: Date, required: true },
  signatureObtained: { type: Boolean, default: false },
  remark: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Donation = mongoose.model('Donation', donationSchema);

module.exports = Donation;
