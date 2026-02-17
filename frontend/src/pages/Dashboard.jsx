import { Search, Mail, Bell, MoreVertical, TrendingUp, Star, Plus, Lock } from "lucide-react";
import { PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, ResponsiveContainer } from "recharts";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";

// Blood type data - easily editable
const bloodTypeData = [
  { type: "A", count: 150, color: "#ef4444" },
  { type: "B", count: 120, color: "#f97316" },
  { type: "AB", count: 80, color: "#8b5cf6" },
  { type: "O", count: 200, color: "#06b6d4" },
];

// Donors data - easily editable
const donorsData = [
  { firstName: "John", lastName: "Smith", address: "123 Main St, NYC", phone: "+1 234 567 890", bloodGroup: "A+" },
  { firstName: "Sarah", lastName: "Johnson", address: "456 Oak Ave, LA", phone: "+1 345 678 901", bloodGroup: "B-" },
  { firstName: "Michael", lastName: "Brown", address: "789 Pine Rd, Chicago", phone: "+1 456 789 012", bloodGroup: "O+" },
  { firstName: "Emily", lastName: "Davis", address: "321 Elm St, Houston", phone: "+1 567 890 123", bloodGroup: "AB+" },
  { firstName: "David", lastName: "Wilson", address: "654 Maple Dr, Phoenix", phone: "+1 678 901 234", bloodGroup: "A-" },
];

// Stats data - easily editable
const statsData = {
  totalBags: { value: 550, change: 12.5, trend: [30, 45, 35, 50, 40, 55, 60] },
  totalDonors: { value: 1240, change: 8.3, trend: [20, 35, 25, 40, 30, 45, 50] },
  youngDonors: { value: 380, change: 15.2, bars: [40, 60, 80, 55, 70, 90, 75] },
};

const Dashboard = () => {
  const totalBags = bloodTypeData.reduce((sum, item) => sum + item.count, 0);
  const navigate = useNavigate();
  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">Dashboard</h1>
        <div className="header-actions">
          
          <div className="header-icon">
            <button
              type="button"
              className="icon-button"
              onClick={() => navigate('/admin/blood-request')}
              aria-label="Blood Requests"
            >
              <Mail size={24} />
            </button>
          </div>
          <div className="header-icon" style={{ position: "relative" }}>
            <button
              type="button"
              className="icon-button"
              onClick={() => navigate('/admin/new-donor')}
              aria-label="New Donor Notifications">
              <Bell />
              <span style={{
                position: "absolute",
                top: "4px",
                right: "4px",
                width: "8px",
                height: "8px",
                backgroundColor: "var(--blood-red)",
                borderRadius: "50%"
              }}></span>
            </button>
            
          </div>
        </div>
      </div>

      {/* Blood Type Cards + Quick Actions */}
      <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1.5rem" }}>
        {/* Blood Type Cards */}
        <div className="blood-type-cards" style={{ flex: 1 }}>
          {bloodTypeData.map((blood) => (
            <div key={blood.type} className="blood-card">
              <div 
                className="blood-icon"
                style={{ backgroundColor: blood.color }}
              >
                {blood.type}
              </div>
              <div className="blood-info">
                <h3>{blood.count}</h3>
                <p>Bags</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        <div>
          {/* Donors Table */}
          <div className="donors-section" onClick={()=> navigate('/admin/user')}>
            <div className="section-header">
              <h2 className="section-title">Donors</h2>
            </div>
            <table className="donors-table">
              <thead>
                <tr>
                  <th>First Name - Last Name</th>
                  <th>Address</th>
                  <th>Phone</th>
                  <th>Blood Group</th>
                </tr>
              </thead>
              <tbody>
                {donorsData.map((donor, index) => (
                  <tr key={index}>
                    <td>{donor.firstName} {donor.lastName}</td>
                    <td>{donor.address}</td>
                    <td>{donor.phone}</td>
                    <td>
                      <span className="blood-badge">{donor.bloodGroup}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bottom Stats Cards */}
          <div className="stats-grid">
            {/* Total Bags */}
            <div className="stat-card blue">
              <div className="stat-header">
                <span className="stat-title">Total Bags</span>
                <span className="stat-badge">+{statsData.totalBags.change}%</span>
              </div>
              <div className="stat-value">{statsData.totalBags.value}</div>
              <div className="stat-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={statsData.totalBags.trend.map((v, i) => ({ v, i }))}>
                    <Line type="monotone" dataKey="v" stroke="rgba(26, 20, 20, 0.8)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Total Donors */}
            <div className="stat-card coral">
              <div className="stat-header">
                <span className="stat-title">Total Donors</span>
                <span className="stat-badge">+{statsData.totalDonors.change}%</span>
              </div>
              <div className="stat-value">{statsData.totalDonors.value}</div>
              <div className="stat-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={statsData.totalDonors.trend.map((v, i) => ({ v, i }))}>
                    <Line type="monotone" dataKey="v" stroke="rgba(255,255,255,0.8)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Young Donors */}
            <div className="stat-card purple">
              <div className="stat-header">
                <span className="stat-title">Young Donors (18-25)</span>
                <span className="stat-badge">+{statsData.youngDonors.change}%</span>
              </div>
              <div className="stat-value">{statsData.youngDonors.value}</div>
              <div className="stat-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statsData.youngDonors.bars.map((v, i) => ({ v, i }))}>
                    <Bar dataKey="v" fill="rgba(255,255,255,0.6)" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Current Stock Donut Chart */}
        <div className="stock-section"  onClick={()=> navigate('/admin/blood-stock')}>
          <div className="section-header">
            <h2 className="section-title">Current Stock</h2>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bloodTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  dataKey="count"
                  strokeWidth={0}
                >
                  {bloodTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="chart-center">
              <div className="chart-center-value">{totalBags}</div>
              <div className="chart-center-label">Total Bags</div>
            </div>
          </div>
          <div className="legend">
            {bloodTypeData.map((blood) => (
              <div key={blood.type} className="legend-item">
                <div className="legend-left">
                  <div className="legend-dot" style={{ backgroundColor: blood.color }}></div>
                  <span className="legend-label">Type {blood.type}</span>
                </div>
                <span className="legend-value">{blood.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
