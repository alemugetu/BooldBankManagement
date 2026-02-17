import { Routes, Route } from "react-router-dom";
import LoginForm from "./pages/LoginForm";
import AdminHome from "./pages/AdminHome";
import EmployeeHome from "./pages/EmployeeHome";
import Dashboard from "./pages/Dashboard";
import NewDonor from "./pages/NewDonor";
import Request from "./pages/Request";
import History from "./pages/History";
import Settings from "./pages/Settings";
import User from "./pages/User";
import BloodStock from "./pages/BloodStock";
import DonationForm from "./pages/DonationForm";
import HospitalHistory from "./pages/HospitalHistory";
import EmployeeHistory from "./pages/EmployeeHistory";
import LabReceive from "./pages/LabReceive";
import LabResult from "./pages/LabResult";
import LabNurseHome from "./pages/LabNurseHome";
import CounselingQueue from "./pages/CounselingQueue.jsx";
import CounselingDetails from "./pages/CounselingDetails.jsx";
import LabAssistance from "./pages/LabAssistance.jsx";
import LabDashboard from "./pages/labDashboard.jsx";
import CounselHome from "./pages/CounselHome.jsx";
import CounselDashboard from "./pages/CounselDashboard.jsx";
import AdminEmployees from "./pages/AdminEmployees.jsx";
import BloodTypeDetail from "./pages/BloodTypeDetail.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginForm />} />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminHome />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="new-donor" element={<NewDonor />} />
        <Route path="user" element={<User />} />
        <Route path="blood-request" element={<Request />} />
        <Route path="add-donor" element={<DonationForm />} />
        <Route path="history" element={<History />} />
        <Route path="blood-stock" element={<BloodStock />} />
        <Route path="blood-stock/:bloodType" element={<BloodTypeDetail />} />
        <Route path="hospital-history" element={<HospitalHistory />} />
        <Route path="employees" element={<AdminEmployees />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Employee routes */}
      <Route path="/employee" element={<EmployeeHome />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="add-donor" element={<DonationForm />} />
        <Route path="blood-stock" element={<BloodStock />} />
        <Route path="hospital-history" element={<HospitalHistory />} />
        <Route path="new-donor" element={<NewDonor />} />
        <Route path="my-history" element={<EmployeeHistory />} />
      </Route>

      <Route path="/labnurse" element={<LabNurseHome />} >
        <Route path="dashboard" element={<LabDashboard />} />
        <Route path="add-donor" element={<DonationForm />} />
        <Route path="lab-receive" element={<LabReceive />} />
        <Route path="lab/result" element={<LabResult />} />
        <Route path="update-result" element={<LabAssistance />} />
        <Route path="settings" element={<Settings />} />
        <Route path="my-history" element={<EmployeeHistory />} />
      </Route>

      <Route path="/counsel" element={<CounselHome />} >
        <Route path="dashboard" element={<CounselDashboard />} />
        <Route path="add-donor" element={<DonationForm />} />
        <Route path="counseling" element={<CounselingQueue />} />
        <Route path="counseling/details" element={<CounselingDetails />} />
        <Route path="my-history" element={<EmployeeHistory />} />
      </Route>

    </Routes>
  );
}
