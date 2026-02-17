/* const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Donor = require('../models/Donor');
const Donation = require('../models/Donation');
const BloodStock = require('../models/BloodStock');

// SAVE DONATION (And create donor if new)
// POST /api/donations
router.post('/', async (req, res) => {
  
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const input = req.body;
    let donorId = input.donorId;

    // 1. Create Donor if 'new'
    if (input.donorType === 'new' || !donorId) {
      const newDonor = new Donor({
        firstName: input.firstName,
        secondName: input.secondName,
        lastName: input.lastName,
        dob: input.dob,
        contact: input.contact,
        email: input.email,
        gender: input.gender,
        bloodGroup: input.bloodGroup,
        address: input.address
      });
      const savedDonor = await newDonor.save();
      donorId = savedDonor._id;
    }

    // 2. Create Donation Record
    const newDonation = new Donation({
      donorId: donorId,
      packNo: input.packNo,
      bloodPressure: input.bloodPressure,
      volume: input.volume,
      screenBy: input.screenBy,
      donationDate: input.donationDate,
      signatureObtained: input.signature,
      remark: input.remark
    });
    await newDonation.save();

    // 3. Update Blood Stock (Increment)
    await BloodStock.findOneAndUpdate(
      { bloodType: input.bloodGroup },
      { $inc: { units: 1 } }, // Increment by 1
      { upsert: true, new: true, session } // Create if not exists
    );

    await session.commitTransaction();
    session.endSession();

    res.json({
      success: true,
      message: 'Donation record saved successfully',
      donorId: donorId
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Save donation error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET DONATION HISTORY (For Admin or Specific User)
// GET /api/donations/history?username=...&role=...
router.get('/history', async (req, res) => {
  try {
    const { username, role } = req.query;

    let filter = {};
    // If employee, only show their screened donations
    if (role !== 'admin' && username) {
      filter.screenBy = username;
    }

    // Populate donor info
    const donations = await Donation.find(filter)
      .populate('donorId', 'firstName lastName gender bloodGroup contact')
      .sort({ donationDate: -1 });

    // Format for frontend
    const history = donations.map(d => ({
      donor_id: d.donorId._id,
      first_name: d.donorId.firstName,
      last_name: d.donorId.lastName,
      gender: d.donorId.gender,
      blood_group: d.donorId.bloodGroup,
      contact: d.donorId.contact,
      pack_no: d.packNo,
      donation_date: d.donationDate,
      volume: d.volume,
      blood_pressure: d.bloodPressure,
      screen_by: d.screenBy,
      remark: d.remark
    }));

    res.json(history);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
*/

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Donor = require('../models/Donor');
const Donation = require('../models/Donation');
const BloodStock = require('../models/BloodStock');

// SAVE DONATION (And create donor if new)
// POST /api/donations
router.post('/', async (req, res) => {
  try {
    const input = req.body;
    let donorId = input.donorId;

    // 1. Create Donor if 'new'
    if (input.donorType === 'new' || !donorId) {
      const newDonor = new Donor({
        firstName: input.firstName,
        secondName: input.secondName,
        lastName: input.lastName,
        dob: input.dob,
        contact: input.contact,
        email: input.email,
        gender: input.gender,
        bloodGroup: input.bloodGroup,
        address: input.address
      });
      const savedDonor = await newDonor.save(); // no session
      donorId = savedDonor._id;
    }

    // 2. Create Donation Record
    const newDonation = new Donation({
      donorId: donorId,
      packNo: input.packNo,
      bloodPressure: input.bloodPressure,
      volume: input.volume,
      screenBy: input.screenBy,
      donationDate: input.donationDate,
      signatureObtained: input.signature,
      remark: input.remark
    });
    await newDonation.save(); // no session

    // 3. Update Blood Stock (Increment)
    await BloodStock.findOneAndUpdate(
      { bloodType: input.bloodGroup },
      { $inc: { units: 1 } }, // Increment by 1
      { upsert: true, new: true } // no session
    );

    res.json({
      success: true,
      message: 'Donation record saved successfully',
      donorId: donorId
    });

  } catch (error) {
    console.error('Save donation error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET DONATION HISTORY (For Admin or Specific User)
// GET /api/donations/history?username=...&role=...
// GET DONATION HISTORY (For Admin or Specific User)
router.get('/history', async (req, res) => {
  try {
    const { username, role } = req.query;

    let filter = {};
    if (role !== 'admin' && username) {
      filter.screenBy = username;
    }

    // Populate donor info
    const donations = await Donation.find(filter)
      .populate('donorId', 'firstName secondName lastName gender bloodGroup contact')
      .sort({ donationDate: -1 });

    // Format for frontend safely
    const history = donations
      .filter(d => d.donorId) // skip donations without donor
      .map(d => ({
        donor_id: d.donorId._id,
        first_name: d.donorId.firstName,
        second_name: d.donorId.secondName,
        last_name: d.donorId.lastName,
        gender: d.donorId.gender,
        blood_group: d.donorId.bloodGroup,
        contact: d.donorId.contact,
        pack_no: d.packNo,
        donation_date: d.donationDate,
        volume: d.volume,
        blood_pressure: d.bloodPressure,
        screen_by: d.screenBy,
        remark: d.remark
      }));
console.log('Donation history fetched:', history);
    res.json(history);

  } catch (error) {
    console.error('Donation history error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
