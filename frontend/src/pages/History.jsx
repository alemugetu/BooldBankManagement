import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './History.css';

const History = () => {
  const navigate = useNavigate();
  const role = sessionStorage.getItem("role");
  const [stats, setStats] = useState({
    totalUnits: 0,
    totalDonations: 0,
    totalRequests: 0,
    criticalTypes: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [stockData, donationsData, historyData] = await Promise.all([
        getBloodStock(),
        getDonations(),
        getHospitalHistory()
      ]);

      const totalUnits = stockData.success 
        ? stockData.data.reduce((sum, item) => sum + item.units, 0) 
        : 0;
      const criticalTypes = stockData.success 
        ? stockData.data.filter(item => item.units <= 5).length 
        : 0;

      setStats({
        totalUnits,
        totalDonations: donationsData.success ? donationsData.data.length : 0,
        totalRequests: historyData.success ? historyData.data.length : 0,
        criticalTypes
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickLinks = [
    {
      title: 'Blood Stock',
      description: 'View and manage available blood inventory',
      icon: 'droplet',
      path: role === "admin" ? '/admin/blood-stock' : '/labnurse/blood-stock',
      color: 'red'
    },
    {
      title: 'Manage Employees',
      description: 'View and manage employee accounts',
      icon: 'users',
      path: role === "admin" ? '/admin/employees' : '/',
      color: 'purple'
    },
    {
      title: 'Hospital Requests',
      description: 'Track blood distribution to hospitals',
      icon: 'building',
      path: '/admin/hospital-history',
      color: 'blue'
    },
    {
      title: 'Donation Records',
      description: 'View all blood donation records',
      icon: 'heart',
      path: '/admin/new-donor',
      color: 'green'
    }
  ];

  const renderIcon = (iconName) => {
    const icons = {
      droplet: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
        </svg>
      ),
      building: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/>
        </svg>
      ),
      heart: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      ),
      users: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      ),
      flask: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 3h6M12 3v6l5 8H7l5-8z"/><path d="M8 17h8"/>
        </svg>
      ),
      chart: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/>
        </svg>
      )
    };
    return icons[iconName] || icons.droplet;
  };

  return (
    <div className="dashboard-page">
      {/* Header */}
    {/*
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-brand">
            <div className="brand-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
              </svg>
            </div>
            <div className="brand-text">
              <h1>Blood Bank Management</h1>
              <p>Central Dashboard</p>
            </div>
          </div>
          <div className="header-date">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
      </header>
    */}
      <main className="dashboard-main">
        {/* Stats Section 
        <section className="stats-section">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon red">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
                </svg>
              </div>
              <div className="stat-content">
                <span className="stat-value">{loading ? '...' : stats.totalUnits}</span>
                <span className="stat-label">Total Blood Units</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
              </div>
              <div className="stat-content">
                <span className="stat-value">{loading ? '...' : stats.totalDonations}</span>
                <span className="stat-label">Total Donations</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/>
                </svg>
              </div>
              <div className="stat-content">
                <span className="stat-value">{loading ? '...' : stats.totalRequests}</span>
                <span className="stat-label">Hospital Requests</span>
              </div>
            </div>

            <div className={`stat-card ${stats.criticalTypes > 0 ? 'warning' : ''}`}>
              <div className="stat-icon orange">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              </div>
              <div className="stat-content">
                <span className="stat-value">{loading ? '...' : stats.criticalTypes}</span>
                <span className="stat-label">Critical Stock Types</span>
              </div>
            </div>
          </div>
        </section>
        */}

        {/* Quick Links Section */}
        <section className="links-section">
          <h2 className="section-title">Quick Access</h2>
          <div className="links-grid">
            {quickLinks.map((link, index) => (
              <Link to={link.path} key={index} className={`link-card ${link.color}`}>
                <div className="link-icon">
                  {renderIcon(link.icon)}
                </div>
                <div className="link-content">
                  <h3>{link.title}</h3>
                  <p>{link.description}</p>
                </div>
                <div className="link-arrow">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default History;