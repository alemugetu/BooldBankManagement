import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './BloodStock.css';

const BloodStock = () => {
  const navigate = useNavigate();
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/inventory/stock');
      const data = await response.json();
      if (data.success) {
        setStock(data.data);
      }
    } catch (error) {
      console.error('Error fetching blood stock:', error);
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

  const totalUnits = stock.reduce((sum, item) => sum + item.units, 0);
  const criticalCount = stock.filter(item => item.units <= 5).length;
  const lowCount = stock.filter(item => item.units > 5 && item.units <= 15).length;

  return (
    <div className="blood-stock-page">
      {/* Header */}
      <header className="blood-stock-header">
        <div className="header-content">
          <div className="header-left">
            <button className="back-button" onClick={() => navigate('/admin/history')}>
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
              <h1>Blood Stock Inventory</h1>
            </div>
          </div>
          <div className="header-right">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
            </svg>
            <span>Last updated: {new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </header>

      <main className="blood-stock-main">
        {/* Summary Cards */}
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-card-content">
              <div className="summary-info">
                <p className="summary-label">Total Units</p>
                <p className="summary-value">{totalUnits}</p>
              </div>
              <div className="summary-icon primary">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
                </svg>
              </div>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-card-content">
              <div className="summary-info">
                <p className="summary-label">Blood Types</p>
                <p className="summary-value">{stock.length}</p>
              </div>
              <div className="summary-icon secondary">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
              </div>
            </div>
          </div>

          <div className={`summary-card ${criticalCount > 0 ? 'border-critical' : ''}`}>
            <div className="summary-card-content">
              <div className="summary-info">
                <p className="summary-label">Critical</p>
                <p className="summary-value critical">{criticalCount}</p>
              </div>
              <div className="summary-icon critical">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              </div>
            </div>
          </div>

          <div className={`summary-card ${lowCount > 0 ? 'border-low' : ''}`}>
            <div className="summary-card-content">
              <div className="summary-info">
                <p className="summary-label">Low Stock</p>
                <p className="summary-value low">{lowCount}</p>
              </div>
              <div className="summary-icon low">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Blood Stock Grid */}
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <div className="stock-grid">
          {stock.map((item, index) => {
              const stockStatus = getStockStatus(item.units);
              const progressValue = getProgressValue(item.units);
              return (
                <Link 
                  to={`/admin/blood-stock/${encodeURIComponent(item.blood_type)}`} 
                  key={index} 
                  className="stock-card-link"
                >
                  <div className="stock-card">
                    <div className={`stock-card-indicator ${stockStatus.status}`} />
                    <div className="stock-card-header">
                      <h2 className="blood-type">{item.blood_type}</h2>
                      <span className={`status-badge ${stockStatus.status}`}>
                        {stockStatus.label}
                      </span>
                    </div>
                    <div className="stock-card-body">
                      <div className="units-display">
                        <span className="units-number">{item.units}</span>
                        <span className="units-label">units</span>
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
                        Updated: {new Date(item.last_updated).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="legend-card">
          <h3 className="legend-title">Stock Status Legend</h3>
          <div className="legend-items">
            <div className="legend-item">
              <div className="legend-dot critical" />
              <span>Critical (≤5 units)</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot low" />
              <span>Low (6-15 units)</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot moderate" />
              <span>Moderate (16-30 units)</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot sufficient" />
              <span>Sufficient (30+ units)</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BloodStock;