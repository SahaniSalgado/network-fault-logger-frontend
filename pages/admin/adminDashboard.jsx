import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// AdminDashboard displays summary statistics and quick navigation for admins.
// It fetches fault metrics from the backend and auto-refreshes the dashboard periodically.
export default function AdminDashboard() {
  const API_BASE = "http://localhost:5000/api";

  const getAreaName = (fault) => {
    return fault.location?.locationName || fault.locationName || fault.area || "Unknown area";
  };

  const getFaultTimestamp = (fault) => {
    const dateValue = fault.createdAt || fault.updatedAt || fault.date || fault.timestamp;
    const parsed = dateValue ? new Date(dateValue) : null;
    return parsed && !Number.isNaN(parsed.getTime()) ? parsed : null;
  };

  const getStatusTone = (status) => {
    const normalized = (status || "").toLowerCase();
    if (normalized.includes("complete") || normalized.includes("resolved")) {
      return "bg-emerald-500/20 text-emerald-200 border-emerald-400/30";
    }
    if (normalized.includes("progress") || normalized.includes("ongoing") || normalized.includes("working")) {
      return "bg-sky-500/20 text-sky-200 border-sky-400/30";
    }
    return "bg-amber-500/20 text-amber-200 border-amber-400/30";
  };

  const formatTimestamp = (fault) => {
    const dateValue = getFaultTimestamp(fault);
    if (!dateValue) return "Date unavailable";

    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dateValue);
  };

  // LIVE STATS STATE
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    technicians: 0,
  });

  const [recentFaults, setRecentFaults] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [recentFaultsLoading, setRecentFaultsLoading] = useState(true);

  // FETCH DATA FROM BACKEND
  useEffect(() => {

    const fetchStats = async () => {
      try {
        setStatsLoading(true);

        const res = await fetch(`${API_BASE}/faults/stats`);
        const data = await res.json();

        setStats(data);

      } catch (error) {
        console.error("Error loading dashboard stats:", error);
      } finally {
        setStatsLoading(false);
      }
    };

    const fetchRecentFaults = async () => {
      try {
        setRecentFaultsLoading(true);

        const res = await fetch(`${API_BASE}/faults`);
        if (!res.ok) {
          throw new Error(`Unable to load faults (${res.status})`);
        }

        const data = await res.json();
        const faultList = Array.isArray(data) ? data : data.faults ?? [];

        const sorted = [...faultList].sort((a, b) => {
          const timeA = getFaultTimestamp(a)?.getTime() ?? 0;
          const timeB = getFaultTimestamp(b)?.getTime() ?? 0;
          return timeB - timeA;
        });

        setRecentFaults(sorted.slice(0, 3));
      } catch (error) {
        console.error("Error loading recent faults:", error);
        setRecentFaults([]);
      } finally {
        setRecentFaultsLoading(false);
      }
    };

    fetchStats();
    fetchRecentFaults();

    // OPTIONAL: auto refresh every 15 seconds
    const interval = setInterval(() => {
      fetchStats();
      fetchRecentFaults();
    }, 15000);

    return () => clearInterval(interval);

  }, []);

  return (
    <div className="w-full min-h-screen p-3 text-white md:p-8">

      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">
          Admin Dashboard
        </h1>

        
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6">
          <p className="text-white/70">Total Faults</p>
          <h2 className="text-4xl font-bold mt-2">
            {statsLoading ? "..." : stats.total}
          </h2>
        </div>

        <div className="bg-yellow-500/20 rounded-3xl p-6">
          <p className="text-yellow-200">Pending Faults</p>
          <h2 className="text-4xl font-bold mt-2">
            {statsLoading ? "..." : stats.pending}
          </h2>
        </div>

        <div className="bg-green-500/20 rounded-3xl p-6">
          <p className="text-green-200">Completed Faults</p>
          <h2 className="text-4xl font-bold mt-2">
            {statsLoading ? "..." : stats.completed}
          </h2>
        </div>

        <div className="bg-cyan-500/20 rounded-3xl p-6">
          <p className="text-cyan-200">Technicians</p>
          <h2 className="text-4xl font-bold mt-2">
            {statsLoading ? "..." : stats.technicians}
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

          {recentFaultsLoading ? (
            <div className="text-white/70">Loading recent faults...</div>
          ) : recentFaults.length === 0 ? (
            <div className="text-white/70">No fault records found yet.</div>
          ) : (
            <div className="space-y-3">
              {recentFaults.map((fault) => {
                const status = fault.status || "Pending";
                const location = getAreaName(fault);
                const type = fault.faultType || fault.type || "Unknown";

                return (
                  <div
                    key={fault._id || fault.id || `${type}-${location}-${status}`}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-white">{type}</p>
                        <p className="text-sm text-white/65 mt-1">{location}</p>
                        <p className="text-xs text-white/50 mt-2">{formatTimestamp(fault)}</p>
                      </div>

                      <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusTone(status)}`}>
                        {status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* QUICK ACTIONS */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6">

          <h2 className="text-2xl font-semibold mb-5">
            Quick Actions
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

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
              className="h-14 bg-orange-600 rounded-xl flex items-center justify-center hover:bg-orange-500 transition sm:col-span-2"
            >
              Reports
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}