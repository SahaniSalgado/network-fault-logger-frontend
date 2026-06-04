import { Link, Routes, Route } from "react-router-dom";
import AdminDashboard from "./admin/adminDashboard";
import UserRecords from "./admin/userRecords";
import FaultRecords from "./admin/FaultRecords";
import Reports from "./admin/Reports";

export default function AdminPage() {
  return (
    <div className="w-full h-screen flex">

      {/* SIDEBAR */}
      <div className="w-[300px] h-full bg-white flex flex-col p-4 gap-4">
        <img src="/sltLogo_02.png" alt="SLT Mobitel Logo" className="h-[40px] object-contain mb-6" />
        <Link to="/admin">Dashboard</Link>
        <Link to="/admin/users">Users</Link>
        <Link to="/admin/faults">Faults</Link>
        <Link to="/admin/reports">Reports & Analytics</Link>
      </div>

      {/* CONTENT */}
      <div className="w-[calc(100%-300px)] h-full">

        <style>{`
          .animated-bg {
            background: linear-gradient(-45deg,#023EBA,#064E3B,#0A2342);
            background-size: 400% 400%;
            animation: gradientMove 10s ease infinite;
            height: 100%;
            width: 100%;
            color: white;
          }

          @keyframes gradientMove {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
        `}</style>

        <div className="animated-bg p-6">

          <Routes>
            <Route index element={<AdminDashboard/>} />
            <Route path="users" element={<UserRecords/>} />
            <Route path="faults" element={<FaultRecords/>} />
            <Route path="reports" element={<Reports/>} />
          </Routes>

        </div>

      </div>
    </div>
  );
}