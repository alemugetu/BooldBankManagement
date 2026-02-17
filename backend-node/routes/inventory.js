const express = require('express');
const router = express.Router();
const BloodStock = require('../models/BloodStock');
const HospitalHistory = require('../models/HospitalHistory');

// GET BLOOD STOCK
// GET /api/inventory/stock
router.get('/stock', async (req, res) => {
  try {
    // Initialize default blood types if empty
    const count = await BloodStock.countDocuments();
    if (count === 0) {
      const types = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
      const docs = types.map(type => ({ bloodType: type, units: Math.floor(Math.random() * 50) + 5 }));
      await BloodStock.insertMany(docs);
    }

    const stock = await BloodStock.find().sort({ bloodType: 1 });
    
    // Map to match PHP response format if needed
    // PHP returned: [{id, blood_type, units, last_updated}]
    // We return similar structure
    const data = stock.map(s => ({
      id: s._id,
      blood_type: s.bloodType,
      units: s.units,
      last_updated: s.lastUpdated
    }));

    res.json({ success: true, data: data });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET HOSPITAL REQUEST HISTORY
// GET /api/inventory/hospital-history
router.get('/hospital-history', async (req, res) => {
  try {
    const history = await HospitalHistory.find().sort({ date: -1 });
    
    // Format snake_case for frontend compatibility
    const data = history.map(h => ({
      id: h._id,
      hospital_name: h.hospitalName,
      blood_type: h.bloodType,
      units: h.units,
      contact_person: h.contactPerson,
      phone: h.phone,
      purpose: h.purpose,
      date: h.date
    }));

    res.json({ success: true, data: data });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
