import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function AdminDashboard() {

  // LIVE STATS STATE
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    technicians: 0,
  });

  const [loading, setLoading] = useState(true);

  // FETCH DATA FROM BACKEND
  useEffect(() => {

    const fetchStats = async () => {
      try {
        setLoading(true);

        const res = await fetch("http://localhost:5000/api/faults/stats");
        const data = await res.json();

        setStats(data);

      } catch (error) {
        console.error("Error loading dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    // OPTIONAL: auto refresh every 15 seconds
    const interval = setInterval(fetchStats, 15000);

    return () => clearInterval(interval);

  }, []);

  return (
    <div className="w-full min-h-screen p-8 text-white">

      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">
          Admin Dashboard
        </h1>

        <p className="text-white/70 mt-2">
          Monitor and manage network fault operations
        </p>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6">
          <p className="text-white/70">Total Faults</p>
          <h2 className="text-4xl font-bold mt-2">
            {loading ? "..." : stats.total}
          </h2>
        </div>

        <div className="bg-yellow-500/20 rounded-3xl p-6">
          <p className="text-yellow-200">Pending Faults</p>
          <h2 className="text-4xl font-bold mt-2">
            {loading ? "..." : stats.pending}
          </h2>
        </div>

        <div className="bg-green-500/20 rounded-3xl p-6">
          <p className="text-green-200">Completed Faults</p>
          <h2 className="text-4xl font-bold mt-2">
            {loading ? "..." : stats.completed}
          </h2>
        </div>

        <div className="bg-cyan-500/20 rounded-3xl p-6">
          <p className="text-cyan-200">Technicians</p>
          <h2 className="text-4xl font-bold mt-2">
            {loading ? "..." : stats.technicians}
          </h2>
        </div>

      </div>

      {/* SECOND ROW */}
      <div className="grid lg:grid-cols-2 gap-8 mt-8">

        {/* RECENT FAULTS */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6">

          <h2 className="text-2xl font-semibold mb-5">
            Recent Faults
          </h2>

          <div className="text-white/70">
            Live data coming from backend table...
          </div>

        </div>

        {/* QUICK ACTIONS */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6">

          <h2 className="text-2xl font-semibold mb-5">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 gap-4">

            <Link
              to="/admin/create-fault"
              className="h-14 bg-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-500 transition"
            >
              Create Fault
            </Link>

            <Link
              to="/admin/faults"
              className="h-14 bg-green-600 rounded-xl flex items-center justify-center hover:bg-green-500 transition"
            >
              View Faults
            </Link>

            <Link
              to="/admin/users"
              className="h-14 bg-purple-600 rounded-xl flex items-center justify-center hover:bg-purple-500 transition"
            >
              Manage Users
            </Link>

            <Link
              to="/admin/reports"
              className="h-14 bg-orange-600 rounded-xl flex items-center justify-center hover:bg-orange-500 transition"
            >
              Reports
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}