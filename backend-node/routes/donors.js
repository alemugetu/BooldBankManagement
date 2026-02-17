const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');

// CHECK IF DONOR EXISTS (ROBUST VERSION)
// GET /api/donors/check?contact=...&email=...

router.get('/check', async (req, res) => {
  try {
    let { contact, email } = req.query;

    // If nothing provided, no duplicate
    if (!contact && !email) {
      return res.json({ success: true, exists: false });
    }

    // --- Normalization helpers ---
    const normalizePhone = (phone) =>
      phone.replace(/\s+/g, '').replace(/^\+/, '');

    const normalizeEmail = (email) =>
      email.trim().toLowerCase();

    // Normalize inputs
    if (contact) contact = normalizePhone(contact);
    if (email) email = normalizeEmail(email);

    // Build OR query safely
    const query = { $or: [] };

    if (contact) {
      query.$or.push({
        contact: { $regex: `^${contact}$` }
      });
    }

    if (email) {
      query.$or.push({
        email: { $regex: `^${email}$`, $options: 'i' }
      });
    }

    // If OR array is empty (extra safety)
    if (query.$or.length === 0) {
      return res.json({ success: true, exists: false });
    }

    const donor = await Donor.findOne(query);

    if (!donor) {
      return res.json({ success: true, exists: false });
    }

    // Build clear duplicate message
    const reasons = [];

    if (contact && donor.contact === contact) {
      reasons.push(`phone number (${contact})`);
    }

    if (
      email &&
      donor.email &&
      donor.email.toLowerCase() === email
    ) {
      reasons.push(`email (${email})`);
    }

    return res.json({
      success: true,
      exists: true,
      message: `Donor already exists with ${reasons.join(' and ')}`,
      donorId: donor._id
    });

  } catch (error) {
    console.error('Duplicate check error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking donor'
    });
  }
});


// SEARCH DONORS
// POST /api/donors/search
router.post('/search', async (req, res) => {
  try {
    const { type, query } = req.body;
    
    if (!query) {
      return res.json({ status: 'error', message: 'Search query is required', donors: [] });
    }

    let searchCriteria = {};

    if (type === 'phone') {
      // Regex for partial match
      searchCriteria = { contact: { $regex: query, $options: 'i' } };
    } else {
      // Search by name (first, second, or last)
      searchCriteria = {
        $or: [
          { firstName: { $regex: query, $options: 'i' } },
          { secondName: { $regex: query, $options: 'i' } },
          { lastName: { $regex: query, $options: 'i' } }
        ]
      };
    }

    const donors = await Donor.find(searchCriteria).limit(10);

    res.json({
      status: 'success',
      message: `${donors.length} donor(s) found`,
      donors: donors
    });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// GET ALL DONORS
// GET /api/donors
router.get('/', async (req, res) => {
  try {
    const donors = await Donor.find().sort({ _id: -1 }); // Newest first
    
    // Format for frontend
    const formattedDonors = donors.map(d => ({
      id: d._id,
      name: `${d.firstName} ${d.secondName} ${d.lastName}`,
      sex: d.gender,
      bloodType: d.bloodGroup,
      phone: d.contact,
      // Calculate age
      age: d.dob ? Math.floor((new Date() - new Date(d.dob)) / 31557600000) : 'N/A',
      avatar: `https://i.pravatar.cc/40?u=${d._id}`
    }));

    res.json({ status: 'success', donors: formattedDonors });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
