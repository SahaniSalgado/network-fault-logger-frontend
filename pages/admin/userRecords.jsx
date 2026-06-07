import { useEffect, useState } from "react";

export default function UserRecords() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // FORM
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Technician");
  const [phone, setPhone] = useState("");

  // FETCH USERS
  const fetchUsers = async () => {
    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/users");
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

  // ADD USER
  const addUser = async () => {
    if (!name || !email) {
      alert("Name & Email required");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role, phone }),
      });

      const newUser = await res.json();

      setUsers((prev) => [...prev, newUser]);

      setName("");
      setEmail("");
      setPhone("");
      setRole("Technician");
    } catch (err) {
      console.error(err);
    }
  };

  // DELETE USER
  const deleteUser = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/users/${id}`, {
        method: "DELETE",
      });

      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="p-6 text-white">

      {/* TITLE */}
      <h1 className="text-3xl font-bold mb-6">
        User Management
      </h1>
      <p className="text-white/70 mt-2 mb-6">
        Monitor and manage User Records in the system. 
        </p>

      {/* ADD USER FORM */}
      <div className="bg-white/10 p-5 rounded-2xl grid md:grid-cols-4 gap-3 mb-6">

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full Name"
          className="p-3 rounded-xl bg-white/10 outline-none"
        />

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="p-3 rounded-xl bg-white/10 outline-none"
        />

        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone"
          className="p-3 rounded-xl bg-white/10 outline-none"
        />

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="p-3 rounded-xl bg-white/10 outline-none"
        >
          <option>Technician</option>
          <option>Admin</option>
        </select>

        <button
          onClick={addUser}
          className="md:col-span-4 bg-green-500 hover:bg-green-600 transition p-3 rounded-xl font-semibold"
        >
          + Add User
        </button>

      </div>

      {/* TABLE */}
        <div className="backdrop-blur-md bg-white/10 border border-white/10 rounded-3xl overflow-hidden text-white">

        {loading ? (
            <p className="p-5 text-white/70">Loading users...</p>
        ) : (
            <table className="w-full text-sm">

            {/* HEADER */}
            <thead className="bg-white/10 text-white/80">
                <tr>
                <th className="p-3 text-left">Name</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-left">Phone</th>
                <th className="p-3 text-center">Action</th>
                </tr>
            </thead>

            {/* BODY */}
            <tbody>

                {users.map((u) => (
                <tr
                    key={u._id}
                    className="border-t border-white/10 hover:bg-white/5 transition"
                >

                    <td className="p-3 font-medium">{u.name}</td>
                    <td className="p-3 text-white/80">{u.email}</td>
                    <td className="p-3">
                    <span className={`px-3 py-1 rounded-full text-xs ${
                        u.role === "Admin"
                        ? "bg-purple-500/20 text-purple-200"
                        : "bg-blue-500/20 text-blue-200"
                    }`}>
                        {u.role}
                    </span>
                    </td>

                    <td className="p-3 text-white/80">{u.phone || "-"}</td>

                    {/* DELETE BUTTON */}
                    <td className="p-3 text-center">
                    <button
                        onClick={() => deleteUser(u._id)}
                        className="bg-red-500/20 hover:bg-red-500 text-white px-4 py-1 rounded-lg transition"
                    >
                        Delete
                    </button>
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