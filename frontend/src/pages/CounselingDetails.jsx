import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './DonationForm.css';

export default function CounselingDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const donor = location.state?.donor;

  const [counselingNotes, setCounselingNotes] = useState('');
  const [counselingStatus, setCounselingStatus] = useState('Pending');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const role = sessionStorage.getItem("role");
  const prefix = '/counsel';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('http://localhost:5000/api/lab/counseling', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packNo: donor.pack_no,
          donorId: donor.donor_id,
          counselingNotes,
          counselingStatus,
          counselor: sessionStorage.getItem('username') || ''
        }),
      });

      const result = await response.json();

      if (result.status === 'success') {
        setMessage({ type: 'success', text: 'Counseling completed successfully!' });
        setTimeout(() => {
          navigate(`${prefix}/counseling`);
        }, 2000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to save counseling' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error connecting to server' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!donor) {
    navigate(`${prefix}/counseling`);
    return null;
  }

  const getResultClass = (result) => {
    switch(result) {
      case 'Negative': return 'result-safe';
      case 'Positive': return 'result-unsafe';
      default: return 'result-pending';
    }
  };

  return (
    <div className="donation-form-container">
      <div className="form-header">
        <h1>Donor Counseling</h1>
        <p>Pack No: <strong>{donor.pack_no}</strong></p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="donor-info-card">
        <h3>Donor Information</h3>
        <div className="info-grid">
          <div className="info-item">
            <label>Full Name</label>
            <span>{donor.first_name} {donor.last_name}</span>
          </div>
          <div className="info-item">
            <label>Phone Number</label>
            <span>{donor.phone || 'N/A'}</span>
          </div>
          <div className="info-item">
            <label>Email</label>
            <span>{donor.email || 'N/A'}</span>
          </div>
          <div className="info-item">
            <label>Address</label>
            <span>{donor.address || 'N/A'}</span>
          </div>
          <div className="info-item">
            <label>Date of Birth</label>
            <span>{donor.date_of_birth ? new Date(donor.date_of_birth).toLocaleDateString() : 'N/A'}</span>
          </div>
          <div className="info-item">
            <label>Gender</label>
            <span>{donor.gender || 'N/A'}</span>
          </div>
        </div>
      </div>

      <div className="test-results-card">
        <h3>Test Results</h3>
        <div className="info-grid">
          <div className="info-item">
            <label>Blood Type</label>
            <span className="blood-type-display">{donor.blood_type}</span>
          </div>
          <div className="info-item">
            <label>Viral Screening</label>
            <span className={`result-display ${getResultClass(donor.viral_test_result)}`}>
              {donor.viral_test_result}
            </span>
          </div>
          <div className="info-item">
            <label>Test Date</label>
            <span>{new Date(donor.test_date).toLocaleDateString()}</span>
          </div>
          <div className="info-item">
            <label>Lab Technician</label>
            <span>{donor.lab_technician || 'N/A'}</span>
          </div>
          <div className="info-item full-width">
            <label>Lab Remarks</label>
            <span>{donor.remarks || 'No remarks'}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="donation-form">
        <div className="form-section">
          <h3>Counseling Notes</h3>
          
          <div className="form-grid">
            <div className="form-group">
              <label>Counseling Status</label>
              <select
                value={counselingStatus}
                onChange={(e) => setCounselingStatus(e.target.value)}
                required
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Follow-up Required">Follow-up Required</option>
                <option value="Referred">Referred to Specialist</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label>Counseling Notes</label>
              <textarea
                value={counselingNotes}
                onChange={(e) => setCounselingNotes(e.target.value)}
                rows="4"
                placeholder="Enter counseling session notes..."
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="cancel-btn" onClick={() => navigate(`${prefix}/counseling`)}>
            Back
          </button>
          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Complete Counseling'}
          </button>
        </div>
      </form>
    </div>
  );
}
