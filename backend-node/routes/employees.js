const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const Employee = require('../models/Employee');
const User = require('../models/User');


router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find();
    res.json({ success: true, data: employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * CREATE employee + user together
 * POST /api/employees
 */
router.post('/', async (req, res) => {
  try {
    const { fullName, username, email, phone, role, department, password } = req.body;

    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User (login)
    const user = await User.create({
      username,
      password: hashedPassword,
      role
    });

    // Create Employee (profile)
    const employee = await Employee.create({
      fullName,
      username,
      email,
      phone,
      role,
      department,
      isActive: true
    });

    res.json({
      success: true,
      message: 'Employee created successfully',
      data: employee
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
/*
// GET /api/employees
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json({ success: true, employees });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/employees - Add new employee
router.post('/', async (req, res) => {
  try {
    const { fullName, username, email, phone, role, department, password } = req.body;

    if (!fullName || !username || !role || !password) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await Employee.create({
      fullName,
      username,
      email,
      phone,
      role,
      department,
      password: hashedPassword
    });

    res.json({ success: true, message: 'Employee added successfully', employee });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
*/

// PUT /api/employees/:id - Update employee
router.put('/:id', async (req, res) => {
  try {
    const { fullName, username, email, phone, role, department, password } = req.body;

    const updateData = { fullName, username, email, phone, role, department };
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    await Employee.findByIdAndUpdate(req.params.id, updateData);
    res.json({ success: true, message: 'Employee updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/employees/:id - Delete employee
router.delete('/:id', async (req, res) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Employee removed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/employees/:id/reset-password - Reset password
router.post('/:id/reset-password', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ success: false, message: 'Password is required' });

    const hashedPassword = await bcrypt.hash(password, 10);
    await Employee.findByIdAndUpdate(req.params.id, { password: hashedPassword });
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;