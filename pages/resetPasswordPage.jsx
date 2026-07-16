import { BsKeyboard, BsEye, BsEyeSlash } from "react-icons/bs";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

// ResetPasswordPage validates and submits the new password using the token from the email link.
export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleResetPassword(e) {
    e?.preventDefault();

    if (!token) {
      toast.error("Invalid reset link");
      return;
    }

    if (!password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post(`http://localhost:5000/api/users/reset-password/${token}`, {
        password,
        confirmPassword,
      });

      toast.success(res.data?.message || "Password reset successful");
      setPassword("");
      setConfirmPassword("");
      navigate("/signin");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[linear-gradient(-45deg,#023EBA,#064E3B,#0A2342)] bg-size-[400%_400%] animate-gradient">
      <nav className="w-full h-17.5 flex items-center px-4 md:px-6 bg-white/10 backdrop-blur-md shadow-md fixed top-0 left-0 z-10">
        <img
          src="/SLTLogo.png"
          alt="SLT Mobitel Logo"
          className="h-10 md:h-11.25 object-contain"
        />
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 pt-22.5">
        <div className="w-full max-w-sm md:max-w-md backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-2xl p-5 md:p-6">
          <h1 className="text-center text-white text-2xl md:text-3xl font-bold mb-2">
            Reset Password
          </h1>
          <p className="text-center text-white/90 text-sm md:text-base mb-6">
            Enter your new password to secure your account.
          </p>

          <form onSubmit={handleResetPassword}>
            <label className="text-white flex items-center gap-2 text-sm md:text-base">
              <BsKeyboard /> New Password
            </label>
            <div className="relative">
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                className="w-full h-10.5 mt-1 mb-4 px-3 pr-10 rounded-md bg-white/20 text-white placeholder-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white hover:text-cyan-400 transition"
              >
                {showPassword ? <BsEyeSlash size={20} /> : <BsEye size={20} />}
              </button>
            </div>

            <label className="text-white flex items-center gap-2 text-sm md:text-base">
              <BsKeyboard /> Confirm Password
            </label>
            <div className="relative">
              <input
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                className="w-full h-10.5 mt-1 mb-4 px-3 pr-10 rounded-md bg-white/20 text-white placeholder-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white hover:text-cyan-400 transition"
              >
                {showConfirmPassword ? <BsEyeSlash size={20} /> : <BsEye size={20} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 h-11.25 bg-green-600 hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-lg transition"
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>
          </form>

          <p className="text-center text-xs md:text-sm text-white mt-5">
            Return to{" "}
            <Link to="/signin" className="text-cyan-400 font-semibold">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
