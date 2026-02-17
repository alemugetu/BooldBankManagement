const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/User');

// LOGIN
// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user by username
    const user = await User.findOne({ username });
    
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    // Verify password (In a real app, use bcrypt.compare)
    // For this beginner guide, we assume plain text or you can add hashing later.
    // If your existing DB has hashed passwords, you MUST use bcrypt.
    // Here we check if the password matches directly (Simple mode)
    // OR if you want to support the PHP hashes, you need a library.
    // Let's assume for now we just compare strings for simplicity.
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
       // If using hashed passwords, uncomment below and install 'bcryptjs'
       // const isMatch = await bcrypt.compare(password, user.password);
       // if (!isMatch) ...
       return res.status(401).json({ status: 'error', message: 'Incorrect password' });
    }

    // Return success
    res.json({
      status: 'success',
      username: user.username,
      role: user.role
    });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// CHANGE PASSWORD
// POST /api/auth/change-password
router.post('/change-password', async (req, res) => {
  try {
    const { username, old_password, new_password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.password !== old_password) {
      return res.status(401).json({ message: 'Incorrect old password' });
    }

    user.password = new_password;
    await user.save();

    res.json({ message: 'Password changed successfully' });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
