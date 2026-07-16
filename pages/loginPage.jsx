import { BsKeyboard, BsEye, BsEyeSlash } from "react-icons/bs";
import { GrGoogle } from "react-icons/gr";
import { MdEmail } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

// LoginPage provides the user interface and submission flow for existing users.
// It validates input, calls the authentication API, stores the session, and redirects by role.
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleReady, setIsGoogleReady] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID;

  function handleSuccessfulLogin(res, successMessage) {
    localStorage.setItem("user", JSON.stringify(res.data.user));
    localStorage.setItem("token", res.data.token);
    toast.success(successMessage);

    if (res.data.user.role === "admin") {
      navigate("/admin/dashboard");
    } else if (res.data.user.role === "technician") {
      navigate("/createFault");
    } else {
      navigate("/");
    }
  }

  const handleGoogleLogin = async (response) => {
    if (!response?.credential) {
      toast.error("Google sign-in failed. Please try again.");
      return;
    }

    setIsGoogleLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/users/google-login", {
        credential: response.credential,
      });

      handleSuccessfulLogin(res, `Welcome ${res.data.user.firstName}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Google login failed");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    function initializeGoogle() {
      if (!isMounted || !window.google?.accounts?.id || !googleClientId) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleGoogleLogin,
      });

      setIsGoogleReady(true);
    }

    if (window.google?.accounts?.id) {
      initializeGoogle();
      return () => {
        isMounted = false;
      };
    }

    const existingScript = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    if (existingScript) {
      existingScript.addEventListener("load", initializeGoogle);
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.body.appendChild(script);
    }

    return () => {
      isMounted = false;
    };
  }, [googleClientId]);

  function handleGoogleSignInClick() {
    if (!isGoogleReady || !window.google?.accounts?.id) {
      toast.error("Google sign-in is not ready yet. Please try again.");
      return;
    }

    window.google.accounts.id.prompt();
  }


  // Submits the sign-in form and stores the authenticated user session.
  async function handleLogin(e) {
    e?.preventDefault();
    
    // Validation
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    
    try{
      const res = await axios.post("http://localhost:5000/api/users/login", { email, password });

      handleSuccessfulLogin(res, "Login successful! Welcome " + res.data.user.firstName);
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Login failed. Please check your credentials.");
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

        {/* LOGIN CARD */}
        <div className="w-full max-w-sm md:max-w-md backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-2xl p-5 md:p-6">

          <h1 className="text-center text-white text-2xl md:text-3xl font-bold mb-6">
            Login
          </h1>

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

          {/* FORGOT */}
          <p className="text-right text-xs md:text-sm text-white mt-2">
            Forgot password?{" "}
            <Link to="/forget-password" className="text-cyan-400 font-semibold">
              HERE
            </Link>
          </p>

          {/* LOGIN */}
          <button
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full mt-5 h-[45px] bg-red-600 hover:bg-red-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-lg transition"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>

          {/* GOOGLE */}
          <button
            type="button"
            onClick={handleGoogleSignInClick}
            disabled={!isGoogleReady || isGoogleLoading}
            className="w-full mt-3 h-[45px] bg-blue-600 hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-lg flex items-center justify-center gap-2"
          >
            <GrGoogle />
            {isGoogleLoading ? "Signing in..." : "Sign in with Google"}
          </button>

          {/* SIGNUP */}
          <p className="text-center text-xs md:text-sm text-white mt-4">
            Don’t have an account?{" "}
            <Link to="/signup" className="text-cyan-400 font-semibold">
              Register HERE
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}