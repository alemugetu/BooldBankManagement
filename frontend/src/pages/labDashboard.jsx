import React, { useState, useEffect } from 'react';

const LabDashboard = () => {
  const [stats, setStats] = useState({
    pendingTests: 12,
    completedToday: 28,
    criticalResults: 3,
    avgProcessTime: '45 min'
  });

  const [weeklyData] = useState([
    { day: 'Mon', tests: 24 },
    { day: 'Tue', tests: 31 },
    { day: 'Wed', tests: 28 },
    { day: 'Thu', tests: 35 },
    { day: 'Fri', tests: 42 },
    { day: 'Sat', tests: 18 },
    { day: 'Sun', tests: 12 }
  ]);

  const [recentTests] = useState([
    { id: 'LAB-001', donor: 'John Doe', type: 'HIV', status: 'Completed', result: 'Negative' },
    { id: 'LAB-002', donor: 'Jane Smith', type: 'Hepatitis B', status: 'Pending', result: '-' },
    { id: 'LAB-003', donor: 'Mike Johnson', type: 'Blood Type', status: 'Completed', result: 'A+' },
    { id: 'LAB-004', donor: 'Sarah Wilson', type: 'Malaria', status: 'In Progress', result: '-' },
    { id: 'LAB-005', donor: 'Tom Brown', type: 'HIV', status: 'Completed', result: 'Negative' }
  ]);

  useEffect(() => {
    fetch('/api/get_lab_stats.php')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStats(data.stats);
        }
      })
      .catch(() => {});
  }, []);

  const maxTests = Math.max(...weeklyData.map(d => d.tests));

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return '#22c55e';
      case 'Pending': return '#f59e0b';
      case 'In Progress': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, rgba(30, 58, 95, 1) 0%, rgba(45, 90, 135, 1) 50%, rgba(30, 58, 95, 1) 100%)',
      padding: '24px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: 'white', marginBottom: '8px' }}>
          🔬 Employee Dashboard
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.7)' }}>
          Add Donor, Monitor test results and laboratory performance
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <StatCard icon="⏳" title="Pending Tests" value={stats.pendingTests} color="#f59e0b" />
        <StatCard icon="✅" title="Completed Today" value={stats.completedToday} color="#22c55e" />
        <StatCard icon="⚠️" title="Critical Results" value={stats.criticalResults} color="#ef4444" />
        <StatCard icon="⏱️" title="Avg Process Time" value={stats.avgProcessTime} color="#8b5cf6" />
      </div>

      {/* Main Content Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '24px'
      }}>
        {/* Weekly Activity Chart */}
        <div style={{
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>
            📊 Weekly Test Activity
          </h2>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: '200px' }}>
            {weeklyData.map((item, index) => (
              <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ color: 'white', fontSize: '12px', marginBottom: '8px' }}>{item.tests}</span>
                <div style={{
                  width: '100%',
                  height: `${(item.tests / maxTests) * 150}px`,
                  background: 'linear-gradient(180deg, #3b82f6, #1d4ed8)',
                  borderRadius: '8px 8px 4px 4px',
                  transition: 'all 0.3s ease'
                }} />
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', marginTop: '8px' }}>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Tests Table */}
        <div style={{
          background: 'rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          <h2 style={{ color: 'white', fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>
            🧪 Recent Tests
          </h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                  <th style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'left', padding: '12px 8px', fontSize: '12px' }}>ID</th>
                  <th style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'left', padding: '12px 8px', fontSize: '12px' }}>Donor</th>
                  <th style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'left', padding: '12px 8px', fontSize: '12px' }}>Type</th>
                  <th style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'left', padding: '12px 8px', fontSize: '12px' }}>Status</th>
                  <th style={{ color: 'rgba(255,255,255,0.7)', textAlign: 'left', padding: '12px 8px', fontSize: '12px' }}>Result</th>
                </tr>
              </thead>
              <tbody>
                {recentTests.map((test, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <td style={{ color: 'white', padding: '12px 8px', fontSize: '14px' }}>{test.id}</td>
                    <td style={{ color: 'white', padding: '12px 8px', fontSize: '14px' }}>{test.donor}</td>
                    <td style={{ color: 'white', padding: '12px 8px', fontSize: '14px' }}>{test.type}</td>
                    <td style={{ padding: '12px 8px' }}>
                      <span style={{
                        background: getStatusColor(test.status),
                        color: 'white',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}>
                        {test.status}
                      </span>
                    </td>
                    <td style={{ color: 'white', padding: '12px 8px', fontSize: '14px' }}>{test.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: '32px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <ActionButton icon="➕" label="New Test" color="#3b82f6" />
        <ActionButton icon="📋" label="View All Results" color="#22c55e" />
        <ActionButton icon="📊" label="Generate Report" color="#8b5cf6" />
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, color }) => (
  <div style={{
    background: 'rgba(255,255,255,0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: '16px',
    padding: '20px',
    border: '1px solid rgba(255,255,255,0.2)'
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div style={{
        width: '48px',
        height: '48px',
        borderRadius: '12px',
        background: `${color}20`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '24px'
      }}>
        {icon}
      </div>
      <div>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', marginBottom: '4px' }}>{title}</p>
        <p style={{ color: 'white', fontSize: '24px', fontWeight: 'bold' }}>{value}</p>
      </div>
    </div>
  </div>
);

const ActionButton = ({ icon, label, color }) => (
  <button style={{
    background: color,
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  }}>
    {icon} {label}
  </button>
);

export default LabDashboard;
