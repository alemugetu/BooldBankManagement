const mongoose = require('mongoose');

const hospitalHistorySchema = new mongoose.Schema({
  hospitalName: { type: String, required: true },
  bloodType: { type: String, required: true },
  units: { type: Number, required: true },
  contactPerson: { type: String },
  phone: { type: String },
  purpose: { type: String },
  date: { type: Date, default: Date.now }
});

const HospitalHistory = mongoose.model('HospitalHistory', hospitalHistorySchema);

module.exports = HospitalHistory;
