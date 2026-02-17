import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './BloodTypeDetail.css';

const BloodTypeDetail = () => {
  const navigate = useNavigate();
  const { bloodType } = useParams();
  const [stockData, setStockData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [bloodType]);

const fetchData = async () => {
  try {
    const decodedType = decodeURIComponent(bloodType);

    const [stockRes, historyRes] = await Promise.all([
      fetch('http://localhost:5000/api/inventory/stock'),
      fetch('http://localhost:5000/api/inventory/hospital-history')
    ]);

    const stockJson = await stockRes.json();
    const historyJson = await historyRes.json();

    if (stockJson.success) {
      const typeData = stockJson.data.find(
        item => item.blood_type === decodedType
      );
      setStockData(typeData);
    }

    if (historyJson.success) {
      const filteredHistory = historyJson.data.filter(
        item => item.blood_type === decodedType
      );
      setHistory(filteredHistory);
    }

  } catch (error) {
    console.error('Error fetching data:', error);
  } finally {
    setLoading(false);
  }
};
  const getStockStatus = (units) => {
    if (units <= 5) return { status: 'critical', label: 'Critical' };
    if (units <= 15) return { status: 'low', label: 'Low' };
    if (units <= 30) return { status: 'moderate', label: 'Moderate' };
    return { status: 'sufficient', label: 'Sufficient' };
  };

  const getProgressValue = (units) => {
    const maxUnits = 50;
    return Math.min((units / maxUnits) * 100, 100);
  };

  if (loading) {
    return (
      <div className="blood-type-detail-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  if (!stockData) {
    return (
      <div className="blood-type-detail-page">
        <header className="detail-header">
          <div className="header-content">
            <button className="back-button" onClick={() => navigate('/blood-stock')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Back to Blood Stock
            </button>
          </div>
        </header>
        <main className="detail-main">
          <div className="not-found-card">
            <h2>Blood type not found</h2>
            <p>The requested blood type "{decodeURIComponent(bloodType)}" was not found.</p>
          </div>
        </main>
      </div>
    );
  }

  const stockStatus = getStockStatus(stockData.units);
  const progressValue = getProgressValue(stockData.units);

  return (
    <div className="blood-type-detail-page">
      {/* Header */}
      <header className="detail-header">
        <div className="header-content">
          <div className="header-left">
            <button className="back-button" onClick={() => navigate('/admin/blood-stock')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Back
            </button>
            <div className="header-divider" />
            <div className="header-title">
              <svg className="blood-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
              </svg>
              <h1>Blood Type {stockData.blood_type}</h1>
            </div>
          </div>
          <span className={`header-status-badge ${stockStatus.status}`}>
            {stockStatus.label}
          </span>
        </div>
      </header>

      <main className="detail-main">
        {/* Stock Overview */}
        <div className="overview-section">
          <div className="overview-card main-stat">
            <div className="blood-type-display">
              <span className="blood-type-label">{stockData.blood_type}</span>
            </div>
            <div className="main-stat-content">
              <div className="stat-row">
                <div className="stat-item">
                  <span className="stat-value">{stockData.units}</span>
                  <span className="stat-label">Available Units</span>
                </div>
                <div className="stat-item">
                  <span className={`stat-value ${stockStatus.status}`}>{stockStatus.label}</span>
                  <span className="stat-label">Current Status</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">{history.length}</span>
                  <span className="stat-label">Total Requests</span>
                </div>
              </div>
              <div className="progress-section">
                <div className="progress-header">
                  <span className="progress-label">Stock Level</span>
                  <span className={`progress-value ${stockStatus.status}`}>{Math.round(progressValue)}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className={`progress-fill ${stockStatus.status}`} 
                    style={{ width: `${progressValue}%` }}
                  />
                </div>
              </div>
              <p className="last-updated">
                Last updated: {new Date(stockData.last_updated).toLocaleDateString()} at {new Date(stockData.last_updated).toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="info-cards">
            <div className="info-card">
              <div className="info-icon donations">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </div>
              <div className="info-content">
                <h3>Compatible Recipients</h3>
                <p>{getCompatibleRecipients(stockData.blood_type)}</p>
              </div>
            </div>
            <div className="info-card">
              <div className="info-icon requests">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>
                </svg>
              </div>
              <div className="info-content">
                <h3>Total Units Distributed</h3>
                <p>{history.reduce((sum, item) => sum + (item.units || 0), 0)} units</p>
              </div>
            </div>
          </div>
        </div>

        {/* Request History */}
        <div className="history-section">
          <div className="section-header">
            <h2>Request History</h2>
            <span className="history-count">{history.length} requests</span>
          </div>

          {history.length > 0 ? (
            <div className="history-table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Hospital</th>
                    <th>Units</th>
                    <th>Contact</th>
                    <th>Purpose</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <div className="date-cell">
                          <span className="date-main">{new Date(item.date).toLocaleDateString()}</span>
                          <span className="date-time">{new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </td>
                      <td>
                        <div className="hospital-cell">
                          <span className="hospital-name">{item.hospital_name}</span>
                          <span className="hospital-phone">{item.phone}</span>
                        </div>
                      </td>
                      <td>
                        <span className="units-badge">{item.units} units</span>
                      </td>
                      <td>{item.contact_person}</td>
                      <td>
                        <span className="purpose-text">{item.purpose}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-history">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>
              </svg>
              <p>No request history for this blood type</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// Helper function for blood type compatibility
const getCompatibleRecipients = (bloodType) => {
  const compatibility = {
    'O-': 'All blood types (Universal Donor)',
    'O+': 'O+, A+, B+, AB+',
    'A-': 'A-, A+, AB-, AB+',
    'A+': 'A+, AB+',
    'B-': 'B-, B+, AB-, AB+',
    'B+': 'B+, AB+',
    'AB-': 'AB-, AB+',
    'AB+': 'AB+ (Universal Recipient)'
  };
  return compatibility[bloodType] || 'Unknown';
};

export default BloodTypeDetail;
