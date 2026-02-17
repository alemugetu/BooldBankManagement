import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Hospitalhistory.css';

export default function CounselingQueue() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/lab/counseling-queue');
      const result = await response.json();
      
      if (Array.isArray(result)) {
        setDonors(result);
      } else {
        setError('Failed to fetch counseling queue');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const filteredDonors = donors.filter(donor => 
    donor.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donor.phone?.includes(searchTerm) ||
    donor.pack_no?.includes(searchTerm)
  );

  const getResultBadgeClass = (result) => {
    switch(result) {
      case 'Negative': return 'result-negative';
      case 'Positive': return 'result-positive';
      case 'Inconclusive': return 'result-inconclusive';
      default: return '';
    }
  };

  const handleViewDetails = (donor) => {
    const role = sessionStorage.getItem("role");
    const prefix = '/counsel';
    navigate(`${prefix}/counseling/details`, { state: { donor } });
  };

  return (
    <div className="hospital-history-container">
      <div className="history-header">
        <h1>Counseling - Donor Results</h1>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, phone, or pack no..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Pack No</th>
                <th>Full Name</th>
                <th>Phone</th>
                <th>Blood Type</th>
                <th>Viral Test</th>
                <th>Test Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonors.length > 0 ? (
                filteredDonors.map((donor, index) => (
                  <tr key={index}>
                    <td>{donor.pack_no}</td>
                    <td>{donor.first_name} {donor.last_name}</td>
                    <td>{donor.phone || 'N/A'}</td>
                    <td><span className="blood-group-badge">{donor.blood_type}</span></td>
                    <td>
                      <span className={`result-badge ${getResultBadgeClass(donor.viral_test_result)}`}>
                        {donor.viral_test_result}
                      </span>
                    </td>
                    <td>{new Date(donor.test_date).toLocaleDateString()}</td>
                    <td>
                      <button 
                        className="action-btn view-btn"
                        onClick={() => handleViewDetails(donor)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-records">No donors pending counseling</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
