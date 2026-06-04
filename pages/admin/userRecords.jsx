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
      <div className="bg-white rounded-2xl overflow-hidden text-black">

        {loading ? (
          <p className="p-5">Loading users...</p>
        ) : (
          <table className="w-full">

            {/* HEADER */}
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
                <th className="text-center">Action</th>
              </tr>
            </thead>

            {/* BODY */}
            <tbody>

              {users.map((u) => (
                <tr
                  key={u._id}
                  className="border-t hover:bg-blue-50 transition"
                >

                  <td className="p-3 font-medium">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.phone || "-"}</td>

                  {/* DELETE BUTTON */}
                  <td className="text-center">
                    <button
                      onClick={() => deleteUser(u._id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded-lg transition"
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