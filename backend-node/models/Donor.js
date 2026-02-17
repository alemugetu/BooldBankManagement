const mongoose = require('mongoose');

// Define the schema (structure) for a Donor
const donorSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  secondName: { type: String, required: true },
  lastName: { type: String, required: true },
  dob: { type: Date, required: true },
  contact: { type: String, required: true, unique: true },
  email: { type: String, unique: true, sparse: true },
  gender: { type: String, required: true },
  bloodGroup: { type: String, required: true },
  address: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Create the model
const Donor = mongoose.model('Donor', donorSchema);

module.exports = Donor;
