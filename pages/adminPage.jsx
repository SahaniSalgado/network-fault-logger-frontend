import { Link, Routes, Route } from "react-router-dom";
import AdminDashboard from "./admin/adminDashboard";
import UserRecords from "./admin/userRecords";
import FaultRecords from "./admin/FaultRecords";
import Reports from "./admin/Reports";

export default function AdminPage() {
  return (
    <div className="w-full h-screen flex">

      {/* SIDEBAR */}
      <div className="w-[300px] min-h-screen flex flex-col p-5 gap-3
                bg-white border-r border-gray-200">

        {/* LOGO */}
        <img
          src="/sltLogo_02.png"
          alt="SLT Mobitel Logo"
          className="h-[40px] object-contain mb-6"
        />

        {/* LINKS */}
        <Link
          to="/admin"
          className="px-4 py-3 rounded-xl text-black
                    hover:bg-blue-100 hover:text-blue-700 transition"
        >
          Dashboard
        </Link>

        <Link
          to="/admin/users"
          className="px-4 py-3 rounded-xl text-black
                    hover:bg-blue-100 hover:text-blue-700 transition"
        >
          Users
        </Link>

        <Link
          to="/admin/faults"
          className="px-4 py-3 rounded-xl text-black
                    hover:bg-blue-100 hover:text-blue-700 transition"
        >
          Faults
        </Link>

        <Link
          to="/admin/reports"
          className="px-4 py-3 rounded-xl text-black
                    hover:bg-blue-100 hover:text-blue-700 transition"
        >
          Reports & Analytics
        </Link>

      </div>




      {/* CONTENT */}
      <div className="w-[calc(100%-300px)] h-full">

        <style>{`
        .animated-bg {
          background: linear-gradient(
            -45deg,
            #023EBA,
            #064E3B,
            #0A2342
          );
          background-size: 400% 400%;
          animation: gradientMove 10s ease infinite;

          min-height: 100vh;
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