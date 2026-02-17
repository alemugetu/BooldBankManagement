// models/Employee.js
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  /*fullName: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  email: { type: String },
  phone: { type: String },
  role: { type: String, required: true, enum: ['nurse', 'lab_nurse', 'hospital', 'counsel', 'admin'] },
  department: { type: String },
  password: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
  */
  fullName: { type: String, required: true },
  username: { type: String, required: true, unique: true }, // link to User
  role: { type: String, required: true }, // admin, employee, labnurse
  department: String,
  phone: String,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Employee', employeeSchema);
