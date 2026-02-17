import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDonations.css'; // Reusing existing CSS

export default function LabReceive() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/lab/queue');
      const result = await response.json();
      
      if (Array.isArray(result)) { 
        setQueue(result);
      } else {
        setError('Failed to fetch lab queue');
      }
    } catch (err) {
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = (donation) => {
    // Navigate to result form with donation data
    const role = sessionStorage.getItem("role");
    const prefix = '/labnurse';
    navigate(`${prefix}/lab/result`, { state: { donation } });
  };

  return (
    <div className="hospital-history-container">
      <div className="history-header">
        <h1>Laboratory - Pending Tests</h1>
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
                <th>Date</th>
                <th>Pack No</th>
                <th>Donor Name</th>
                <th>Donor Blood Group</th>
                <th>Volume</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {queue.length > 0 ? (
                queue.map((item, index) => (
                  <tr key={index}>
                    <td>{new Date(item.donation_date).toLocaleDateString()}</td>
                    <td>{item.pack_no}</td>
                    <td>{item.first_name} {item.last_name}</td>
                    <td><span className="blood-group-badge">{item.donor_blood_group}</span></td>
                    <td>{item.volume}ml</td>
                    <td>
                      <button 
                        className="action-btn"
                        style={{backgroundColor: '#3498db', color: 'white', padding: '5px 10px', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                        onClick={() => handleProcess(item)}
                      >
                        Enter Results
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-records">No pending tests</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
