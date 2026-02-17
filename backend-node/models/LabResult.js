const mongoose = require('mongoose');
const Donor = require('./Donor');

const labResultSchema = new mongoose.Schema({
  packNo: { type: String, required: true, unique: true },
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
  bloodType: { type: String, required: true },
  viralTestResult: { type: String, required: true },
  labTechnician: { type: String, required: true },
  testDate: { type: Date, default: Date.now },
  remarks: { type: String },
  
});

const LabResult = mongoose.model('LabResult', labResultSchema);

module.exports = LabResult;
