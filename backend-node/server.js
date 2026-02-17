const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');

// Initialize the app
const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // Allow frontend to communicate
app.use(bodyParser.json()); // Parse JSON data sent from frontend

// Connect to MongoDB
// 'blood-bank-db' is the name of the database. It will be created automatically.
mongoose.connect('mongodb://127.0.0.1:27017/blood-bank-db')
  .then(() => console.log('✅ Connected to MongoDB successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// --- Routes ---

// Import route files
const authRoutes = require('./routes/auth');
const donorRoutes = require('./routes/donors');
const donationRoutes = require('./routes/donations');
const inventoryRoutes = require('./routes/inventory');
const labRoutes = require('./routes/lab');
const employeeRoutes = require('./routes/employees');


// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/lab', labRoutes);
app.use('/api/employees', employeeRoutes);

// Simple test route
app.get('/', (req, res) => {
  res.send('Blood Donation Backend is Running!');
});

// Seed Initial User (For beginner convenience)
const User = require('./models/User');
const Employee = require('./models/Employee');

async function seedInitialData() {
  try {
    const userCount = await User.countDocuments();

    if (userCount === 0) {
      console.log('🌱 Seeding default users and employees...');

      // ADMIN
      await User.create({
        username: 'admin',
        password: 'admin123',
        role: 'admin'
      });

      await Employee.create({
        fullName: 'System Admin',
        username: 'admin',
        role: 'admin',
        department: 'Administration',
        phone: '0999999999'
      });

      // NURSE
      await User.create({
        username: 'nurse',
        password: '123',
        role: 'employee'
      });

      await Employee.create({
        fullName: 'Blood Bank Nurse',
        username: 'nurse',
        role: 'employee',
        department: 'Donation',
        phone: '0911111111'
      });

      // LAB NURSE
      await User.create({
        username: 'lab nurse',
        password: '123',
        role: 'labnurse'
      });

      await Employee.create({
        fullName: 'Dagmawit Mesfin Kebede',
        username: 'lab nurse',
        role: 'labnurse',
        department: 'Laboratory',
        phone: '0922222222'
      });

      // ADMIN
      await User.create({
        username: 'counsel',
        password: '123',
        role: 'counsel'
      });

      await Employee.create({
        fullName: 'Abel Mulugeta Tadesse',
        username: 'counsel',
        role: 'counsel',
        department: 'Counseling',
        phone: '0999999999'
      });

      console.log('✅ Default Users & Employees created');
    }
  } catch (err) {
    console.error('❌ Seed error:', err);
  }
}

seedInitialData();


// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
