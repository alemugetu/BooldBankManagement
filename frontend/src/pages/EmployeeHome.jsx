// src/pages/EmployeeHome.jsx
import { Outlet, useNavigate } from "react-router-dom";
import SideMenu from "../components/SideMenu";
import { useEffect, useState } from "react";

export default function EmployeeHome() {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const username = sessionStorage.getItem("username");
    const role = sessionStorage.getItem("role");
    if (!username || role !== "employee") {
      navigate("/");
    } 
  }, []);
  const handleLogout = () => {
    sessionStorage.removeItem("username");
    sessionStorage.removeItem("role");
    // Clear user session or token
    navigate("/");
  };

  return (
    <div style={{ display: "flex" }}>
      <SideMenu 
        role="employee" 
        onLogout={handleLogout} 
        isCollapsed={isCollapsed} 
        onToggle={() => setIsCollapsed(!isCollapsed)} 
      />
      <div style={{ 
        flex: 1, 
        background: "linear-gradient(135deg, #fee2e2 0%, #fecaca 50%, #fca5a5 100%)", 
        marginLeft: isCollapsed ? "80px" : "260px", 
        minHeight: "100vh",
        transition: "margin-left 0.3s ease"
      }}>
        <Outlet /> {/* Dashboard / register donor */}
      </div>
    </div>
  );
}
