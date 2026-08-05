import { useEffect, useState } from "react";
import { BsEye, BsEyeSlash } from "react-icons/bs";

// UserRecords lets admins view and delete technician accounts.
// It loads users from the backend and sends deletion requests for selected technician records.
export default function UserRecords() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [showAdminConfirmPassword, setShowAdminConfirmPassword] = useState(false);
  const [adminForm, setAdminForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    employeeId: "",
    password: "",
    confirmPassword: "",
  });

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

  const approveUser = async (id) => {
    try {
      setApprovingId(id);

      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/users/${id}/approve`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const payload = await res.json();

      if (!res.ok) {
        throw new Error(payload.message || "Approval failed");
      }

      setUsers((prev) =>
        prev.map((user) =>
          user._id === id ? { ...user, approvalStatus: "approved" } : user
        )
      );
    } catch (err) {
      console.error("Approval failed:", err);
      alert(err.message || "Approval failed");
    } finally {
      setApprovingId(null);
    }
  };

  const createAdmin = async (e) => {
    e?.preventDefault();

    if (
      !adminForm.firstName ||
      !adminForm.lastName ||
      !adminForm.email ||
      !adminForm.employeeId ||
      !adminForm.password ||
      !adminForm.confirmPassword
    ) {
      alert("Please fill in all admin account fields");
      return;
    }

    if (adminForm.password !== adminForm.confirmPassword) {
      alert("Admin passwords do not match");
      return;
    }

    if (adminForm.password.length < 6) {
      alert("Admin password must be at least 6 characters");
      return;
    }

    try {
      setCreatingAdmin(true);

      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/users/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: adminForm.firstName,
          lastName: adminForm.lastName,
          email: adminForm.email,
          employeeId: adminForm.employeeId.trim(),
          password: adminForm.password,
        }),
      });

      const payload = await res.json();

      if (!res.ok) {
        throw new Error(payload.message || "Failed to create admin account");
      }

      setAdminForm({
        firstName: "",
        lastName: "",
        email: "",
        employeeId: "",
        password: "",
        confirmPassword: "",
      });

      setShowAdminForm(false);
      setShowAdminPassword(false);
      setShowAdminConfirmPassword(false);

      await fetchUsers();
      alert("Admin account created successfully");
    } catch (err) {
      console.error("Create admin failed:", err);
      alert(err.message || "Failed to create admin account");
    } finally {
      setCreatingAdmin(false);
    }
  };

  const formatName = (user) => {
    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    return fullName || "-";
  };

  const pendingTechnicians = users.filter(
    (user) => user.role === "technician" && user.approvalStatus === "pending"
  );

  return (
    <div className="p-3 text-white md:p-6">
      <h1 className="text-3xl font-bold mb-6">User Management</h1>
      <p className="text-white/70 mt-2 mb-6">
        Monitor and manage user records in the system.
      </p>

      <div className="mb-6 backdrop-blur-md bg-white/10 border border-white/10 rounded-3xl overflow-hidden text-white">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="text-xl font-semibold">Pending Registration Approvals</h2>
          <span className="text-xs rounded-full bg-amber-400/20 text-amber-200 px-3 py-1">
            {pendingTechnicians.length} Pending
          </span>
        </div>

        {loading ? (
          <p className="p-5 text-white/70">Loading pending registrations...</p>
        ) : pendingTechnicians.length === 0 ? (
          <p className="p-5 text-white/70">No pending technician registrations.</p>
        ) : (
          <>
            <table className="w-full text-sm md:hidden">
              <thead className="bg-white/10 text-white/80">
                <tr>
                  <th className="p-3 text-left">Employee ID</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingTechnicians.map((user) => (
                  <tr
                    key={user._id}
                    className="border-t border-white/10 hover:bg-white/5 transition"
                  >
                    <td className="p-3 font-medium">{user.employeeId || "-"}</td>
                    <td className="p-3 font-medium">{formatName(user)}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => approveUser(user._id)}
                        disabled={approvingId === user._id}
                        className="bg-emerald-500/20 hover:bg-emerald-500 disabled:bg-gray-500/40 disabled:cursor-not-allowed text-white px-4 py-1 rounded-lg transition"
                      >
                        {approvingId === user._id ? "Approving..." : "Approve"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <table className="hidden w-full text-sm md:table">
            <thead className="bg-white/10 text-white/80">
              <tr>
                <th className="p-3 text-left">Employee ID</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {pendingTechnicians.map((user) => (
                <tr
                  key={user._id}
                  className="border-t border-white/10 hover:bg-white/5 transition"
                >
                  <td className="p-3 font-medium">{user.employeeId || "-"}</td>
                  <td className="p-3 font-medium">{formatName(user)}</td>
                  <td className="p-3 text-white/80">{user.email}</td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => approveUser(user._id)}
                      disabled={approvingId === user._id}
                      className="bg-emerald-500/20 hover:bg-emerald-500 disabled:bg-gray-500/40 disabled:cursor-not-allowed text-white px-4 py-1 rounded-lg transition"
                    >
                      {approvingId === user._id ? "Approving..." : "Approve"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            </table>
          </>
        )}
      </div>

      <div className="backdrop-blur-md bg-white/10 border border-white/10 rounded-3xl overflow-hidden text-white">
        {loading ? (
          <p className="p-5 text-white/70">Loading users...</p>
        ) : (
          <>
            <table className="w-full text-sm md:hidden">
              <thead className="bg-white/10 text-white/80">
                <tr>
                  <th className="p-3 text-left">Employee ID</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Role</th>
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
                  </tr>
                ))}
              </tbody>
            </table>

            <table className="hidden w-full text-sm md:table">
            <thead className="bg-white/10 text-white/80">
              <tr>
                <th className="p-3 text-left">Employee ID</th>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-left">Approval</th>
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

                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs ${
                        user.approvalStatus === "pending"
                          ? "bg-amber-500/20 text-amber-200"
                          : "bg-emerald-500/20 text-emerald-200"
                      }`}
                    >
                      {user.approvalStatus === "pending" ? "pending" : "approved"}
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
          </>
        )}
      </div>

      <div className="mt-8 mb-2 flex justify-end">
        <button
          type="button"
          onClick={() => setShowAdminForm((prev) => !prev)}
          className="h-12 min-w-36 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 shadow-lg transition"
          aria-label="Create admin account"
          title="Create admin account"
        >
          Create Admin
        </button>
      </div>

      {showAdminForm && (
        <div className="mt-4 backdrop-blur-md bg-white/10 border border-white/10 rounded-3xl overflow-hidden text-white">
          <div className="px-5 py-4 border-b border-white/10">
            <h2 className="text-xl font-semibold">Add Admin Account</h2>
            <p className="text-xs text-white/70 mt-1">
              Only currently signed-in admins can create new admin accounts.
            </p>
          </div>

          <form onSubmit={createAdmin} className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="First name"
              value={adminForm.firstName}
              onChange={(e) => setAdminForm((prev) => ({ ...prev, firstName: e.target.value }))}
              className="h-10 rounded-lg bg-white/15 border border-white/20 px-3 text-white placeholder-white/60 outline-none"
            />
            <input
              type="text"
              placeholder="Last name"
              value={adminForm.lastName}
              onChange={(e) => setAdminForm((prev) => ({ ...prev, lastName: e.target.value }))}
              className="h-10 rounded-lg bg-white/15 border border-white/20 px-3 text-white placeholder-white/60 outline-none"
            />
            <input
              type="email"
              placeholder="Email"
              value={adminForm.email}
              onChange={(e) => setAdminForm((prev) => ({ ...prev, email: e.target.value }))}
              className="h-10 rounded-lg bg-white/15 border border-white/20 px-3 text-white placeholder-white/60 outline-none"
            />
            <input
              type="text"
              placeholder="Employee ID"
              value={adminForm.employeeId}
              onChange={(e) => setAdminForm((prev) => ({ ...prev, employeeId: e.target.value }))}
              className="h-10 rounded-lg bg-white/15 border border-white/20 px-3 text-white placeholder-white/60 outline-none"
            />
            <div className="relative">
              <input
                type={showAdminPassword ? "text" : "password"}
                placeholder="Password"
                value={adminForm.password}
                onChange={(e) => setAdminForm((prev) => ({ ...prev, password: e.target.value }))}
                className="h-10 w-full rounded-lg bg-white/15 border border-white/20 px-3 pr-10 text-white placeholder-white/60 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowAdminPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition"
                aria-label={showAdminPassword ? "Hide password" : "Show password"}
                title={showAdminPassword ? "Hide password" : "Show password"}
              >
                {showAdminPassword ? <BsEyeSlash size={18} /> : <BsEye size={18} />}
              </button>
            </div>
            <div className="relative">
              <input
                type={showAdminConfirmPassword ? "text" : "password"}
                placeholder="Confirm password"
                value={adminForm.confirmPassword}
                onChange={(e) => setAdminForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                className="h-10 w-full rounded-lg bg-white/15 border border-white/20 px-3 pr-10 text-white placeholder-white/60 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowAdminConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white transition"
                aria-label={showAdminConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                title={showAdminConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              >
                {showAdminConfirmPassword ? <BsEyeSlash size={18} /> : <BsEye size={18} />}
              </button>
            </div>
            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={creatingAdmin}
                className="bg-indigo-500/30 hover:bg-indigo-500 disabled:bg-gray-500/40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition"
              >
                {creatingAdmin ? "Creating Admin..." : "Create Admin"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAdminForm(false);
                  setShowAdminPassword(false);
                  setShowAdminConfirmPassword(false);
                }}
                className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}