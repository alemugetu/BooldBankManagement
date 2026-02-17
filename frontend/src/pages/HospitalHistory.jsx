import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './HospitalHistory.css';

const HospitalHistory = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const role = sessionStorage.getItem("role");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/inventory/hospital-history');
      const data = await response.json();
      if (data.success) {
        setHistory(data.data);
      }
    } catch (error) {
      console.error('Error fetching hospital history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter(item =>
    item.hospital_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.blood_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="hospital-history-container">
      <div className="history-header">
        <button className="back-btn" onClick={() => navigate(role === "admin" ? '/admin/history' : '/labnurse/history')}>
          ← Back to History
        </button>
        <h1>🏥 Hospital Blood Request History</h1>
      </div>

      <div className="history-controls">
        <input
          type="text"
          placeholder="Search by hospital or blood type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Hospital Name</th>
                <th>Blood Type</th>
                <th>Units Taken</th>
                <th>Contact Person</th>
                <th>Phone</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length > 0 ? (
                filteredHistory.map((item, index) => (
                  <tr key={index}>
                    <td>{new Date(item.date).toLocaleDateString()}</td>
                    <td>{item.hospital_name}</td>
                    <td><span className="blood-badge">{item.blood_type}</span></td>
                    <td>{item.units}</td>
                    <td>{item.contact_person}</td>
                    <td>{item.phone}</td>
                    <td>{item.purpose}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">No hospital history found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default HospitalHistory;
