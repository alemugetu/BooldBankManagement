import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './DonationForm.css'; // Reusing form CSS

export default function LabResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const donation = location.state?.donation;

  const [formData, setFormData] = useState({
    packNo: '',
    donorId: '',
    bloodType: '',
    viralTestResult: 'Negative',
    labTechnician: sessionStorage.getItem('username') || '',
    remarks: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const role = sessionStorage.getItem("role");
  const prefix = '/labnurse';

  useEffect(() => {
    if (donation) {
      setFormData(prev => ({
        ...prev,
        packNo: donation.pack_no,
        donorId: donation.donor_id,
        bloodType: donation.donor_blood_group // Default to donor's group, but allow edit if mismatch found
      }));
    } else {
        // Redirect back if no donation data
        navigate(`${prefix}/lab-receive`);
    }
  }, [donation, navigate, prefix]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('http://localhost:5000/api/lab/results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.status === 'success') {
        setMessage({ type: 'success', text: 'Lab result saved successfully!' });
        setTimeout(() => {
          navigate(`${prefix}/lab-receive`); // Go back to queue
        }, 2000);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to save result' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error connecting to server' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!donation) return null;

  return (
    <div className="donation-form-container">
      <div className="form-header">
        <h1>Lab Test Results</h1>
        <p>Enter test results for Pack No: <strong>{donation.pack_no}</strong></p>
      </div>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="donation-form">
        <div className="form-section">
          <h3>Test Details</h3>
          
          <div className="form-grid">
            <div className="form-group">
              <label>Pack No (Read-only)</label>
              <input
                type="text"
                name="packNo"
                value={formData.packNo}
                readOnly
                className="readonly-input"
              />
            </div>

            <div className="form-group">
              <label>Confirmed Blood Type</label>
              <select
                name="bloodType"
                value={formData.bloodType}
                onChange={handleChange}
                required
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div className="form-group">
              <label>Viral Screening Result</label>
              <select
                name="viralTestResult"
                value={formData.viralTestResult}
                onChange={handleChange}
                required
              >
                <option value="Negative">Negative (Safe)</option>
                <option value="Positive">Positive (Unsafe)</option>
                <option value="Inconclusive">Inconclusive</option>
              </select>
            </div>

            <div className="form-group">
              <label>Lab Technician</label>
              <input
                type="text"
                name="labTechnician"
                value={formData.labTechnician}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Remarks</label>
              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleChange}
                rows="3"
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="cancel-btnn" onClick={() => navigate(`${prefix}/lab-receive`)}>
            Cancel
          </button>
          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Results'}
          </button>
        </div>
      </form>
    </div>
  );
}
