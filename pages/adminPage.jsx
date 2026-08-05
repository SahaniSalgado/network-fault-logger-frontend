import { Link, Routes, Route, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import AdminDashboard from "./admin/adminDashboard";
import UserRecords from "./admin/userRecords";
import FaultRecords from "./admin/FaultRecords";
import FaultDetailsPage from "./admin/FaultDetailsPage";
import Reports from "./admin/Reports";

// AdminPage is the main layout for admin users, providing navigation and nested admin routes.
// It loads the current user session, supports logout, and enables mobile responsive sidebar behavior.
export default function AdminPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      setCurrentUser(storedUser ? JSON.parse(storedUser) : null);
    } catch {
      setCurrentUser(null);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/signin");
  };

  return (
    <div className="w-full min-h-screen flex">

      {/* MOBILE MENU BUTTON */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-white text-black p-3 rounded-lg shadow-lg"
      >
        ☰
      </button>

      {/* SIDEBAR */}
      <div
        className={`
          fixed md:static top-0 left-0 z-40
          w-[280px] h-screen
          flex flex-col p-5 gap-3
          bg-white border-r border-gray-200
          transition-transform duration-300 ease-in-out

          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* CLOSE BUTTON (MOBILE ONLY) */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="md:hidden absolute top-4 right-4 text-black text-2xl"
        >
          ✕
        </button>

        {/* LOGO */}
        <img
          src="/sltLogo_02.png"
          alt="SLT Mobitel Logo"
          className="h-[40px] object-contain mb-6 mt-8 md:mt-0"
        />

        {/* MENU LINKS */}
        <Link
          to="/admin"
          onClick={() => setSidebarOpen(false)}
          className="px-4 py-3 rounded-xl text-black hover:bg-blue-100 hover:text-blue-700 transition"
        >
          Dashboard
        </Link>

        <Link
          to="/admin/users"
          onClick={() => setSidebarOpen(false)}
          className="px-4 py-3 rounded-xl text-black hover:bg-blue-100 hover:text-blue-700 transition"
        >
          Users
        </Link>

        <Link
          to="/admin/faults"
          onClick={() => setSidebarOpen(false)}
          className="px-4 py-3 rounded-xl text-black hover:bg-blue-100 hover:text-blue-700 transition"
        >
          Faults
        </Link>

        <Link
          to="/admin/reports"
          onClick={() => setSidebarOpen(false)}
          className="px-4 py-3 rounded-xl text-black hover:bg-blue-100 hover:text-blue-700 transition"
        >
          Reports & Analytics
        </Link>

        <button
          onClick={handleLogout}
          className="px-4 py-3 rounded-xl text-white bg-red-600 hover:bg-red-700 transition mt-auto"
        >
          Logout
        </button>
      </div>

      {/* OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* CONTENT AREA */}
      <div className="flex-1 h-screen overflow-auto">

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

        <div className="animated-bg p-2 md:p-6 pt-16 md:pt-6">
          <div className="mb-4 flex flex-col gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-3 shadow-md md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-white/60">Signed in as</p>
              <p className="text-base font-semibold text-white">
                {currentUser ? `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() : "Guest"}
              </p>
            </div>
            {currentUser && (
              <div className="text-sm text-white/80">
                <p>Employee ID: {currentUser.employeeId || "N/A"}</p>
              </div>
            )}
          </div>
          <Routes>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserRecords />} />
            <Route path="faults" element={<FaultRecords />} />
            <Route path="faults/:id" element={<FaultDetailsPage />} />
            <Route path="reports" element={<Reports />} />
          </Routes>
        </div>

      </div>
    </div>
  );
}