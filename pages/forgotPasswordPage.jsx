import { MdEmail } from "react-icons/md";
import { Link } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

// ForgotPasswordPage collects the user email and requests a password reset link.
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleForgotPassword(e) {
    e?.preventDefault();

    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    setIsLoading(true);

    try {
      await axios.post("http://localhost:5000/api/users/forgot-password", {
        email: email.trim().toLowerCase(),
      });

      toast.success("If your account exists, a reset link has been sent to your email.");
      setEmail("");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send reset request. Please try again.");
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
            Forgot Password
          </h1>
          <p className="text-center text-white/90 text-sm md:text-base mb-6">
            Enter your account email and we will send password reset instructions.
          </p>

          <form onSubmit={handleForgotPassword}>
            <label className="text-white flex items-center gap-2 text-sm md:text-base">
              <MdEmail /> Email
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Enter your email"
              className="w-full h-10.5 mt-1 mb-4 px-3 rounded-md bg-white/20 text-white placeholder-white outline-none"
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 h-11.25 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-lg transition"
            >
              {isLoading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="text-center text-xs md:text-sm text-white mt-5">
            Remembered your password?{" "}
            <Link to="/signin" className="text-cyan-400 font-semibold">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
