import { useEffect, useState } from "react";

// UserRecords lets admins view and delete technician accounts.
// It loads users from the backend and sends deletion requests for selected technician records.
export default function UserRecords() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to load users");
      }

      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const deleteUser = async (id) => {
    const userToDelete = users.find((user) => user._id === id);

    if (!userToDelete) return;

    const confirmed = window.confirm(
      `Delete technician account for ${userToDelete.firstName} ${userToDelete.lastName}?`
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const payload = await res.json();

      if (!res.ok) {
        throw new Error(payload.message || "Delete failed");
      }

      setUsers((prev) => prev.filter((user) => user._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
      alert(err.message || "Delete failed");
    }
  };

  const formatName = (user) => {
    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    return fullName || "-";
  };

  return (
    <div className="p-6 text-white">
      <h1 className="text-3xl font-bold mb-6">User Management</h1>
      <p className="text-white/70 mt-2 mb-6">
        Monitor and manage user records in the system.
      </p>

      <div className="backdrop-blur-md bg-white/10 border border-white/10 rounded-3xl overflow-hidden text-white">
        {loading ? (
          <p className="p-5 text-white/70">Loading users...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-white/10 text-white/80">
              <tr>
                <th className="p-3 text-left">Employee ID</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user._id}
                  className="border-t border-white/10 hover:bg-white/5 transition"
                >
                  <td className="p-3 font-medium">{user.employeeId || "-"}</td>
                  <td className="p-3 font-medium">{formatName(user)}</td>
                  <td className="p-3 text-white/80">{user.email}</td>
                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs ${
                        user.role === "admin"
                          ? "bg-purple-500/20 text-purple-200"
                          : "bg-blue-500/20 text-blue-200"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="p-3 text-center">
                    {user.role === "technician" ? (
                      <button
                        onClick={() => deleteUser(user._id)}
                        className="bg-red-500/20 hover:bg-red-500 text-white px-4 py-1 rounded-lg transition"
                      >
                        Delete
                      </button>
                    ) : (
                      <span className="text-white/50 text-xs">Protected</span>
                    )}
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