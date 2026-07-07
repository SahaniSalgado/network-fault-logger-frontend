import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTrash } from "react-icons/fa";

export default function FaultRecords() {
  const [faults, setFaults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // FETCH FAULTS
  const fetchFaults = async () => {
    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/faults");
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

  return (
    <div className="w-full min-h-screen text-white p-6">

      <h1 className="text-3xl font-bold mb-6">
        Fault Records
      </h1>
      <p className="text-white/70 mt-2 mb-6">
        Monitor and manage Fault Records in the system. You can view details, delete records, and more.
        </p>

      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-4 overflow-x-hidden">

        {loading ? (
          <p className="text-white/70">Loading...</p>
        ) : (
          <table className="w-full table-fixed text-sm">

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
        )}
      </div>
    </div>
  );
}