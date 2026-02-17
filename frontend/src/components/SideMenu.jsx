import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  UserPlus, 
  FileText, 
  Users, 
  History, 
  HeartHandshake, 
  FlaskConical, 
  Settings, 
  LogOut,
  Droplet,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import "./SideMenu.css";

export default function SideMenu({ role, onLogout, isCollapsed, onToggle }) {
  const location = useLocation();
  const isActive = (path) => location.pathname.includes(path);

  const renderLink = (to, icon, label) => (
    <Link 
      to={to} 
      className={`nav-link ${isActive(to) ? 'active' : ''}`}
    >
      <div className="nav-icon">{icon}</div>
      {!isCollapsed && <span>{label}</span>}
      {isCollapsed && <div className="nav-tooltip">{label}</div>}
    </Link>
  );

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="logo-icon">
          <Droplet size={32} strokeWidth={2.5} />
        </div>
        {!isCollapsed && (
          <div className="brand-name">
            {role === 'admin' ? "Admin Portal" : "Employee Portal"}
          </div>
        )}
        <button className="toggle-btn" onClick={onToggle}>
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <div className="sidebar-content">
        <div className="sidebar-section">
          {!isCollapsed && <div className="section-label">Main</div>}
          {renderLink("dashboard", <LayoutDashboard size={20} />, "Dashboard")}
        </div>



        <div className="sidebar-section">
          {!isCollapsed && <div className="section-label">Operations</div>}
          {renderLink("add-donor", <UserPlus size={20} />, "Add Donor")}
          
          {role === "admin" && 
            renderLink("blood-request", <FileText size={20} />, "Blood Requests")
          }
           
          {role === "admin" && 
            renderLink("user", <Users size={20} />, "Donors")
          }

          {role === "labnurse" &&
          renderLink("lab-receive", <FlaskConical size={20} />, "Laboratory")}

           {role === "counsel" &&
          renderLink("counseling", <FlaskConical size={20} />, "Counseling")}

          {role === "labnurse" &&
          renderLink("update-result", <FlaskConical size={20} />, "Update Results")}
        </div>

        <div className="sidebar-section">
          {!isCollapsed && <div className="section-label">Records</div>}
          {role === "admin" && renderLink("history", <History size={20} />, "History")}
          {(role === "employee" || role === "labnurse" || role === "counsel") && renderLink("my-history", <HeartHandshake size={20} />, "My Donations")}
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-section">
          {!isCollapsed && <div className="section-label">Settings</div>}
          {renderLink("settings", <Settings size={20} />, "Settings")}
          
          <button onClick={onLogout} className="logout-btn" title={isCollapsed ? "Logout" : ""}>
            <LogOut size={20} />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
