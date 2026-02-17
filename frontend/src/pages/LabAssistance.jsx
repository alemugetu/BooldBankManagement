import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDonations.css';
import './HospitalHistory.css';

export default function LabAssistance() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingResult, setEditingResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/lab/resultss');
      const result = await response.json();
      
      if (Array.isArray(result)) {
        setResults(result);
      } else {
        setError('Failed to fetch lab results');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results.filter(result => 
    result.pack_no?.includes(searchTerm) ||
    result.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (result) => {
    setEditingResult({
      ...result,
      blood_type: result.blood_type,
      viral_test_result: result.viral_test_result,
      remarks: result.remarks || ''
    });
  };

  const handleCancelEdit = () => {
    setEditingResult(null);
    setMessage({ type: '', text: '' });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditingResult(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateResult = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('http://localhost:5000/api/lab/update-result', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resultId: editingResult.result_id,
          packNo: editingResult.pack_no,
          bloodType: editingResult.blood_type,
          viralTestResult: editingResult.viral_test_result,
          remarks: editingResult.remarks,
          updatedBy: sessionStorage.getItem('username') || ''
        }),
      });

      const result = await response.json();

      if (result.status === 'success') {
        setMessage({ type: 'success', text: 'Result updated successfully!' });
        setEditingResult(null);
        fetchResults();
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to update result' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error connecting to server' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getResultBadgeClass = (result) => {
    switch(result) {
      case 'Negative': return 'result-negative';
      case 'Positive': return 'result-positive';
      case 'Inconclusive': return 'result-inconclusive';
      default: return '';
    }
  };

  return (
    <div className="hospital-history-container">
      <div className="history-header">
        <h1>Lab Assistance - Edit Results</h1>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by pack no or donor name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {message.text && (
        <div className={`message ${message.type}`} style={{ margin: '1rem 0' }}>
          {message.text}
        </div>
      )}

      {editingResult && (
        <div className="edit-modal-overlay">
          <div className="edit-modal">
            <h2>Edit Lab Result</h2>
            <p>Pack No: <strong>{editingResult.pack_no}</strong></p>
            <p>Donor: <strong>{editingResult.first_name} {editingResult.last_name}</strong></p>
            
            <form onSubmit={handleUpdateResult}>
              <div className="form-group">
                <label>Blood Type</label>
                <select
                  name="blood_type"
                  value={editingResult.blood_type}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Blood Type</option>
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
                  name="viral_test_result"
                  value={editingResult.viral_test_result}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Negative">Negative (Safe)</option>
                  <option value="Positive">Positive (Unsafe)</option>
                  <option value="Inconclusive">Inconclusive</option>
                </select>
              </div>

              <div className="form-group">
                <label>Remarks</label>
                <textarea
                  name="remarks"
                  value={editingResult.remarks}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Enter remarks..."
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={handleCancelEdit}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Updating...' : 'Update Result'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner">Loading...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Pack No</th>
                <th>Donor Name</th>
                <th>Blood Type</th>
                <th>Viral Test</th>
                <th>Test Date</th>
                <th>Technician</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.length > 0 ? (
                filteredResults.map((result, index) => (
                  <tr key={index}>
                    <td>{result.pack_no}</td>
                    <td>{result.first_name} {result.last_name}</td>
                    <td><span className="blood-group-badge">{result.blood_type}</span></td>
                    <td>
                      <span className={`result-badge ${getResultBadgeClass(result.viral_test_result)}`}>
                        {result.viral_test_result}
                      </span>
                    </td>
                    <td>{new Date(result.test_date).toLocaleDateString()}</td>
                    <td>{result.lab_technician || 'N/A'}</td>
                    <td>
                      <button 
                        className="action-btn edit-btn"
                        onClick={() => handleEdit(result)}
                      >
                        Edit Result
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-records">No lab results found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
