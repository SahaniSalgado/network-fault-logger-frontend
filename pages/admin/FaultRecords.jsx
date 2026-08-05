import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaTrash, FaChevronDown, FaFilter } from "react-icons/fa";

// FaultRecords provides a searchable and filterable list of fault incidents.
// It supports fetch, filter, delete, and navigation to fault details.
export default function FaultRecords() {
  const [faults, setFaults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const mobileFilterRef = useRef(null);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const moreFiltersRef = useRef(null);
  const [filters, setFilters] = useState({
    techEmployeeId: "",
    techName: "",
    location: "",
    resolver: "",
    status: "All",
    faultType: "",
    startDate: "",
    endDate: "",
  });
  const navigate = useNavigate();

  // FETCH FAULTS
  const fetchFaults = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.append(k, v);
      });

      const url = `http://localhost:5000/api/faults${params.toString() ? `?${params.toString()}` : ""}`;
      const res = await fetch(url);
      const data = await res.json();

      setFaults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // DELETE FAULT
  const deleteFault = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/faults/${id}`, {
        method: "DELETE",
      });

      setFaults((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFaults();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileFilterRef.current && !mobileFilterRef.current.contains(event.target)) {
        setShowMobileFilters(false);
      }
      if (moreFiltersRef.current && !moreFiltersRef.current.contains(event.target)) {
        setShowMoreFilters(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Refetch when filters change
  useEffect(() => {
    // Small debounce to avoid rapid requests
    const id = setTimeout(() => fetchFaults(), 250);
    return () => clearTimeout(id);
  }, [filters]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      techEmployeeId: "",
      techName: "",
      location: "",
      resolver: "",
      status: "All",
      faultType: "",
      startDate: "",
      endDate: "",
    });
  };

  return (
    <div className="w-full min-h-screen text-white p-3 md:p-6">

      <h1 className="text-3xl font-bold mb-6">
        Fault Records
      </h1>
      <p className="text-white/70 mt-2 mb-6">
        Monitor and manage Fault Records in the system. You can view details, delete records, and more.
        </p>

      <div className="overflow-x-hidden rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur-md shadow-lg sm:p-5">

        <div className="relative mb-4 min-w-0 md:hidden" ref={mobileFilterRef}>
          <button
            type="button"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            className="flex w-full items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-left text-sm font-medium text-white transition hover:bg-white/15"
          >
            <FaFilter className="text-xs" aria-hidden="true" />
            <span>Filter options</span>
          </button>

          {showMobileFilters && (
            <div className="absolute left-0 right-0 top-full z-30 mt-2 w-full max-w-full space-y-3 overflow-hidden rounded-2xl border border-white/15 bg-slate-950/95 p-4 shadow-xl">
              <label className="block space-y-2 text-sm text-white/80">
                <span className="text-xs font-semibold uppercase tracking-wide text-white/60">Technician ID</span>
                <input
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
                  placeholder="Enter ID"
                  value={filters.techEmployeeId}
                  onChange={(e) => updateFilter("techEmployeeId", e.target.value)}
                />
              </label>

              <label className="block space-y-2 text-sm text-white/80">
                <span className="text-xs font-semibold uppercase tracking-wide text-white/60">Status</span>
                <select
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
                  value={filters.status}
                  onChange={(e) => updateFilter("status", e.target.value)}
                >
                  <option className="text-sky-950">All</option>
                  <option className="text-sky-950">Pending</option>
                  <option className="text-sky-950">In Progress</option>
                  <option className="text-sky-950">Completed</option>
                </select>
              </label>

              <label className="block space-y-2 text-sm text-white/80">
                <span className="text-xs font-semibold uppercase tracking-wide text-white/60">Fault Type</span>
                <select
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
                  value={filters.faultType}
                  onChange={(e) => updateFilter("faultType", e.target.value)}
                >
                  <option className="text-sky-950" value="">All Types</option>
                  <option className="text-sky-950">Cable Damage</option>
                  <option className="text-sky-950">Fiber Cut</option>
                  <option className="text-sky-950">Equipment Failure</option>
                  <option className="text-sky-950">Tree Damage</option>
                  <option className="text-sky-950">Water/Flood Damage</option>
                  <option className="text-sky-950">Signal Failure</option>
                  <option className="text-sky-950">Other</option>
                </select>
              </label>

              <label className="block space-y-2 text-sm text-white/80">
                <span className="text-xs font-semibold uppercase tracking-wide text-white/60">Technician Name</span>
                <input
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
                  placeholder="Search name"
                  value={filters.techName}
                  onChange={(e) => updateFilter("techName", e.target.value)}
                />
              </label>

              <label className="block space-y-2 text-sm text-white/80">
                <span className="text-xs font-semibold uppercase tracking-wide text-white/60">Location</span>
                <input
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
                  placeholder="Enter location"
                  value={filters.location}
                  onChange={(e) => updateFilter("location", e.target.value)}
                />
              </label>

              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-white/60">Date Range</span>
                <div className="grid grid-cols-1 gap-2">
                  <input
                    type="date"
                    className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
                    value={filters.startDate}
                    onChange={(e) => updateFilter("startDate", e.target.value)}
                  />
                  <input
                    type="date"
                    className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
                    value={filters.endDate}
                    onChange={(e) => updateFilter("endDate", e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    fetchFaults();
                    setShowMobileFilters(false);
                  }}
                  className="h-11 flex-1 rounded-xl bg-emerald-500/20 px-4 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/30"
                >
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearFilters();
                    setShowMobileFilters(false);
                  }}
                  className="h-11 flex-1 rounded-xl border border-white/20 px-4 text-sm text-white/80 transition hover:bg-white/10"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Main Filter Row */}
        <div className="mb-4 hidden flex-col gap-3 md:flex lg:flex-row lg:items-end lg:gap-3">
          
          {/* Technician ID */}
          <div className="flex-1 space-y-2 min-w-0">
            <label className="text-xs font-semibold uppercase tracking-wide text-white/60">
              Technician ID
            </label>
            <input
              className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
              placeholder="Enter ID"
              value={filters.techEmployeeId}
              onChange={(e) => updateFilter("techEmployeeId", e.target.value)}
            />
          </div>

    

          {/* Status */}
          <div className="flex-1 space-y-2 min-w-0">
            <label className="text-xs font-semibold uppercase tracking-wide text-white/60">
              Status
            </label>
            <select
              className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
              value={filters.status}
              onChange={(e) => updateFilter("status", e.target.value)}
            >
              <option className="text-sky-950">All</option>
              <option className="text-sky-950">Pending</option>
              <option className="text-sky-950">In Progress</option>
              <option className="text-sky-950">Completed</option>
            </select>
          </div>

          {/* Fault Type */}
          <div className="flex-1 space-y-2 min-w-0">
            <label className="text-xs font-semibold uppercase tracking-wide text-white/60">
              Fault Type
            </label>
            <select
              className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none transition focus:border-blue-400/60 focus:bg-white/10"
              value={filters.faultType}
              onChange={(e) => updateFilter("faultType", e.target.value)}
            >
              <option className="text-sky-950" value="">All Types</option>
              <option className="text-sky-950">Cable Damage</option>
                  <option className="text-sky-950">Fiber Cut</option>
                  <option className="text-sky-950">Equipment Failure</option>
                  <option className="text-sky-950">Tree Damage</option>
                  <option className="text-sky-950">Water/Flood Damage</option>
                  <option className="text-sky-950">Signal Failure</option>
                  <option className="text-sky-950">Other</option>
            </select>
          </div>

          {/* More Filters Button (web only) */}
          <div className="relative hidden shrink-0 md:block" ref={moreFiltersRef}>
            <button
              onClick={() => setShowMoreFilters(!showMoreFilters)}
              className="h-11 rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-medium text-white transition hover:bg-white/10 flex items-center gap-2 whitespace-nowrap"
            >
              More filters
              <FaChevronDown
                className={`text-xs transition-transform ${showMoreFilters ? "rotate-180" : ""}`}
              />
            </button>

            {/* Dropdown Popover */}
            {showMoreFilters && (
              <div className="absolute right-0 top-full mt-2 w-80 space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl z-50">
                
                {/* Technician Name */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-sky-950">
                    Technician Name
                  </label>
                  <input
                    className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-sky-950 outline-none transition focus:border-blue-400/60 focus:bg-blue-50"
                    placeholder="Search name"
                    value={filters.techName}
                    onChange={(e) => updateFilter("techName", e.target.value)}
                  />
                </div>

                {/* Location */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-sky-950">
                    Location
                  </label>
                  <input
                    className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-sky-950 outline-none transition focus:border-blue-400/60 focus:bg-blue-50"
                    placeholder="Enter location"
                    value={filters.location}
                    onChange={(e) => updateFilter("location", e.target.value)}
                  />
                </div>

                {/* Date Range */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-sky-950">
                    Date Range
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="date"
                      className="h-11 flex-1 rounded-xl border border-gray-200 bg-white px-3 text-sm text-sky-950 outline-none transition focus:border-blue-400/60 focus:bg-blue-50"
                      value={filters.startDate}
                      onChange={(e) => updateFilter("startDate", e.target.value)}
                    />
                    <span className="text-center text-sm text-sky-950 sm:px-1">to</span>
                    <input
                      type="date"
                      className="h-11 flex-1 rounded-xl border border-gray-200 bg-white px-3 text-sm text-sky-950 outline-none transition focus:border-blue-400/60 focus:bg-blue-50"
                      value={filters.endDate}
                      onChange={(e) => updateFilter("endDate", e.target.value)}
                    />
                  </div>
                </div>

                {/* Dropdown Actions */}
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={clearFilters}
                    className="flex-1 h-11 rounded-xl border border-red-300 bg-red-50 px-3 text-sm font-medium text-red-700 transition hover:bg-red-100"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Apply Button */}
          <button
            onClick={() => fetchFaults()}
            className="h-11 rounded-xl bg-emerald-500/20 px-6 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/30 whitespace-nowrap shrink-0"
          >
            Apply
          </button>
        </div>

        {loading ? (
          <p className="text-white/70">Loading...</p>
        ) : (
          <>
            <table className="w-full table-fixed text-sm md:hidden">

              <thead>
                <tr className="border-b border-white/20 text-left">
                  <th className="p-3">Type</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {faults.map((fault) => (
                  <tr
                    key={fault._id}
                    className="border-b border-white/10 hover:bg-white/5"
                  >
                    <td className="p-3">
                      <button
                        onClick={() => navigate(`/admin/faults/${fault._id}`)}
                        className="text-left font-medium text-blue-300 hover:text-blue-200"
                      >
                        {fault.faultType}
                      </button>
                    </td>

                    <td className="p-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          fault.status === "Completed"
                            ? "bg-green-500/20 text-green-300"
                            : "bg-yellow-500/20 text-yellow-300"
                        }`}
                      >
                        {fault.status}
                      </span>
                    </td>

                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => navigate(`/admin/faults/${fault._id}`)}
                          className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-200 hover:bg-blue-500/30"
                        >
                          View
                        </button>
                        <button
                          onClick={() => deleteFault(fault._id)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>

            <table className="hidden w-full table-fixed text-sm md:table">

            <thead>
              <tr className="border-b border-white/20 text-left">
                <th className="p-3">Type</th>
                <th className="p-3">Status</th>
                <th className="p-3">Location</th>
                <th className="p-3">Submitted By</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {faults.map((fault) => (
                <tr
                  key={fault._id}
                  className="border-b border-white/10 hover:bg-white/5"
                >

                  {/* TYPE */}
                  <td className="p-3">
                    <button
                      onClick={() => navigate(`/admin/faults/${fault._id}`)}
                      className="text-left font-medium text-blue-300 hover:text-blue-200"
                    >
                      {fault.faultType}
                    </button>
                  </td>

                  {/* STATUS */}
                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs ${
                        fault.status === "Completed"
                          ? "bg-green-500/20 text-green-300"
                          : "bg-yellow-500/20 text-yellow-300"
                      }`}
                    >
                      {fault.status}
                    </span>
                  </td>

                  {/* LOCATION */}
                  <td className="p-3">
                    {fault.location?.locationName}
                  </td>

                  {/* SUBMITTED BY */}
                  <td className="p-3">
                    {fault.submittedByName || fault.technician?.firstName || fault.employeeName || "Pending"}
                  </td>

                  {/* ACTIONS */}
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        onClick={() => navigate(`/admin/faults/${fault._id}`)}
                        className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-200 hover:bg-blue-500/30"
                      >
                        View
                      </button>
                      <button
                        onClick={() => deleteFault(fault._id)}
                        className="text-red-400 hover:text-red-600"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

            </table>
          </>
        )}
      </div>
    </div>
  );
}