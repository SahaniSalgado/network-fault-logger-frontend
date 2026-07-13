
import { BsKeyboard, BsEye, BsEyeSlash } from "react-icons/bs";
import { MdEmail } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

// RegisterPage manages user registration, input validation, and account creation.
// It supports both technician and admin roles and navigates users to login after success.
export default function RegisterPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("technician");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  // Validates and submits the registration form before redirecting the user to sign in.
  async function handleRegister(e) {
    e?.preventDefault();

    // Validation
    if (!firstName || !lastName || !email || !employeeId || !password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/users/register", {
        firstName,
        lastName,
        email,
        employeeId: employeeId.trim(),
        password,
        role,
      });

      console.log("Register response:", res.data);

      toast.success("Registration successful! Please login");
      
      // Clear form
      setFirstName("");
      setLastName("");
      setEmail("");
      setEmployeeId("");
      setPassword("");
      setConfirmPassword("");

      // Redirect to login
      navigate("/signin");
    } catch (error) {
      console.error("Register error:", error.response?.data || error.message);
      toast.error(
        error.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[linear-gradient(-45deg,#023EBA,#064E3B,#0A2342)] bg-[length:400%_400%] animate-gradient">
      {/* NAVBAR */}
      <nav className="w-full h-[70px] flex items-center px-4 md:px-6 bg-white/10 backdrop-blur-md shadow-md fixed top-0 left-0 z-10">
        <img
          src="/SLTLogo.png"
          alt="SLT Mobitel Logo"
          className="h-[40px] md:h-[45px] object-contain"
        />
      </nav>

      {/* BODY */}
      <div className="flex-1 flex items-center justify-center px-4 pt-[90px]">
        {/* REGISTER CARD */}
        <div className="w-full max-w-sm md:max-w-md backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-2xl p-5 md:p-6">
          <h1 className="text-center text-white text-2xl md:text-3xl font-bold mb-6">
            Register
          </h1>

          <form onSubmit={handleRegister}>
            {/* FIRST NAME */}
            <label className="text-white flex items-center gap-2 text-sm md:text-base">
              First Name
            </label>
          <input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            type="text"
            placeholder="Enter your first name"
            className="w-full h-[42px] mt-1 mb-4 px-3 rounded-md bg-white/20 text-white placeholder-white outline-none"
          />

          {/* LAST NAME */}
          <label className="text-white flex items-center gap-2 text-sm md:text-base">
            Last Name
          </label>
          <input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            type="text"
            placeholder="Enter your last name"
            className="w-full h-[42px] mt-1 mb-4 px-3 rounded-md bg-white/20 text-white placeholder-white outline-none"
          />

          {/* EMAIL */}
          <label className="text-white flex items-center gap-2 text-sm md:text-base">
            <MdEmail /> Email
          </label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Enter your email"
            className="w-full h-[42px] mt-1 mb-4 px-3 rounded-md bg-white/20 text-white placeholder-white outline-none"
          />

          {/* EMPLOYEE ID */}
          <label className="text-white flex items-center gap-2 text-sm md:text-base">
            Employee ID
          </label>
          <input
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            type="text"
            placeholder="Enter your employee ID"
            className="w-full h-[42px] mt-1 mb-4 px-3 rounded-md bg-white/20 text-white placeholder-white outline-none"
          />

          {/* ROLE */}
          <label className="text-white flex items-center gap-2 text-sm md:text-base">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full h-[42px] mt-1 mb-4 px-3 rounded-md bg-white/20 text-white outline-none"
          >
            <option value="technician" className="text-sky-950">
              Technician
            </option>
            <option value="admin" className="text-sky-950">
              Admin
            </option>
          </select>

          {/* PASSWORD */}
          <label className="text-white flex items-center gap-2 text-sm md:text-base">
            <BsKeyboard /> Password
          </label>
          <div className="relative">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="w-full h-[42px] mt-1 mb-4 px-3 pr-10 rounded-md bg-white/20 text-white placeholder-white outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white hover:text-cyan-400 transition"
            >
              {showPassword ? <BsEyeSlash size={20} /> : <BsEye size={20} />}
            </button>
          </div>

          {/* CONFIRM PASSWORD */}
          <label className="text-white flex items-center gap-2 text-sm md:text-base">
            <BsKeyboard /> Confirm Password
          </label>
          <div className="relative">
            <input
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your password"
              className="w-full h-[42px] mt-1 mb-4 px-3 pr-10 rounded-md bg-white/20 text-white placeholder-white outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white hover:text-cyan-400 transition"
            >
              {showConfirmPassword ? <BsEyeSlash size={20} /> : <BsEye size={20} />}
            </button>
          </div>

          {/* REGISTER */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-5 h-[45px] bg-green-600 hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-lg transition"
          >
            {isLoading ? "Registering..." : "Register"}
          </button>

          {/* LOGIN */}
          <p className="text-center text-xs md:text-sm text-white mt-4">
            Already have an account?{" "}
            <Link to="/signin" className="text-cyan-400 font-semibold">
              LOGIN HERE
            </Link>
          </p>
          </form>
        </div>
      </div>
    </div>
  );
}