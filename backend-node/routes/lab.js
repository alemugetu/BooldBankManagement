const express = require('express');
const router = express.Router();
const LabResult = require('../models/LabResult');
const Donation = require('../models/Donation');

// GET LAB QUEUE (Donations without lab results)
// GET /api/lab/queue 
// GET LAB QUEUE
// GET /api/lab/queue
router.get('/queue', async (req, res) => {
  try {
    const queue = await Donation.aggregate([
      // Join donors
      {
        $lookup: {
          from: 'donors',
          localField: 'donorId',
          foreignField: '_id',
          as: 'donor'
        }
      },
      { $unwind: '$donor' },

      // LEFT JOIN lab_results on packNo
      {
        $lookup: {
          from: 'labresults', // collection name (IMPORTANT)
          localField: 'packNo',
          foreignField: 'packNo',
          as: 'labResult'
        }
      },

      // WHERE lab_results.id IS NULL
      {
        $match: {
          labResult: { $eq: [] }
        }
      },

      // Sort by donation date DESC
      {
        $sort: { donationDate: -1 }
      },

      // Select fields (match PHP output)
      {
        $project: {
          donor_id: '$donor._id',
          first_name: '$donor.firstName',
          second_name: '$donor.secondName',
          last_name: '$donor.lastName',
          donor_blood_group: '$donor.bloodGroup',
          pack_no: '$packNo',
          donation_date: '$donationDate',
          volume: '$volume',
          created_at: '$createdAt'
        }
      }
    ]);

    res.json(queue);

  } catch (error) {
    console.error('Lab queue error:', error);
    res.status(500).json({ message: error.message });
  }
});


// SAVE LAB RESULT
// POST /api/lab/results
router.post('/results', async (req, res) => {
  try {
    const { packNo, donorId, bloodType, viralTestResult, labTechnician, testDate, remarks } = req.body;

    const existing = await LabResult.findOne({ packNo });
    if (existing) {
      return res.json({ status: 'error', message: 'Lab result already exists for this Pack No.' });
    }

    const newResult = new LabResult({
      packNo,
      donorId,
      bloodType,
      viralTestResult,
      labTechnician,
      testDate: testDate || new Date(),
      remarks
    });

    await newResult.save();

    res.json({ status: 'success', message: 'Lab result saved successfully' });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// GET ALL LAB RESULTS
// GET /api/lab/results
router.get('/resultss', async (req, res) => {
  try {
    const results = await LabResult.find()
      .populate('donorId', 'firstName secondName lastName')
      .sort({ testDate: -1 });

    const formatted = results.map(r => ({
      result_id: r._id,
      pack_no: r.packNo,
      blood_type: r.bloodType,
      viral_test_result: r.viralTestResult,
      lab_technician: r.labTechnician,
      test_date: r.testDate,
      remarks: r.remarks,

      donor_id: r.donorId?._id,
      first_name: r.donorId?.firstName || '',
      second_name: r.donorId?.secondName || '',
      last_name: r.donorId?.lastName || ''
    }));
 console.log(formatted);
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE LAB RESULT
// POST /api/lab/update-result (using POST to match PHP style often used)
router.post('/update-result', async (req, res) => {
  try {
    const { resultId, bloodType, viralTestResult, remarks, updatedBy } = req.body;

    await LabResult.findByIdAndUpdate(resultId, {
      bloodType,
      viralTestResult,
      remarks,
      // labTechnician: updatedBy // Optional: track who updated
    });

    res.json({ status: 'success', message: 'Result updated successfully' });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// SAVE COUNSELING (Update Lab Result)
// POST /api/lab/counseling
router.post('/counseling', async (req, res) => {
  try {
    const { packNo, counselingStatus, counselingNotes, counselor } = req.body;

    const result = await LabResult.findOneAndUpdate(
      { packNo },
      {
        counselingStatus,
        counselingNotes,
        counselor,
        counselingDate: new Date()
      },
      { new: true }
    );

    if (result) {
      res.json({ status: 'success', message: 'Counseling saved successfully' });
    } else {
      res.json({ status: 'error', message: 'No result found for this pack number' });
    }

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// GET COUNSELING QUEUE
// GET /api/lab/counseling-queue
/*
router.get('/counseling-queue', async (req, res) => {
  try {
    // Get results that might need counseling (e.g., all results or specific ones)
    // For now, let's return all results joined with donor info
    const results = await LabResult.find().sort({ testDate: -1 });
    
    // We need donor details for these results.
    // Since LabResult only has packNo, we have to find the Donation with that packNo, then the Donor.
    // This is a bit complex with current schema.
    // 1. Get all packNos from results
    const packNos = results.map(r => r.packNo);
    
    // 2. Find Donations with these packNos, populate Donor
    const donations = await Donation.find({ packNo: { $in: packNos } }).populate('donorId');
    
    // 3. Merge data
    const queue = results.map(r => {
      const donation = donations.find(d => d.packNo === r.packNo);
      if (!donation || !donation.donorId) return null; // Skip if data missing

      return {
        id: r._id,
        pack_no: r.packNo,
        first_name: donation.donorId.firstName,
        last_name: donation.donorId.lastName,
        phone: donation.donorId.contact,
        blood_type: r.bloodType,
        viral_test_result: r.viralTestResult,
        test_date: r.testDate,
        counseling_status: r.counselingStatus
      };
    }).filter(item => item !== null);

    res.json(queue);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
*/

router.get('/counseling-queue', async (req, res) => {
  try {
    // Fetch all lab results
    const results = await LabResult.find()
      .populate({
        path: 'donorId',                // populate donor info
        select: 'firstName secondName lastName contact bloodGroup'
      })
      .sort({ testDate: -1 });

    // Format for frontend
    const queue = results.map(r => ({
      id: r._id,
      pack_no: r.packNo,
      first_name: r.donorId?.firstName || '',
      second_name: r.donorId?.secondName || '',
      last_name: r.donorId?.lastName || '',
      phone: r.donorId?.contact || '',
      blood_type: r.bloodType,
      viral_test_result: r.viralTestResult,
      test_date: r.testDate,
      counseling_status: r.counselingStatus || 'Pending',
    }));

    res.json(queue);

  } catch (error) {
    console.error('Counseling queue error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
