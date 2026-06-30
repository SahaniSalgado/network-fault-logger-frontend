import { Link } from "react-router-dom";

// Landing page that introduces the fault logging system and directs users to sign in.
export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-900 via-cyan-900 to-slate-900">

      {/* NAVBAR */}
      <nav className="w-full h-[70px] flex items-center px-4 md:px-6 bg-white/10 backdrop-blur-md shadow-md fixed top-0 left-0 z-10">
        <img
          src="/SLTLogo.png"
          alt="SLT Mobitel Logo"
          className="h-[40px] md:h-[45px] object-contain"
        />
      </nav>

      {/* BODY */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 text-center pt-[90px]">

        {/* TITLE */}
        <h1 className="text-white text-xl md:text-5xl font-bold animate-fade-up ">
          Welcome to Network Fault Logger System
        </h1>

        {/* SUBTITLE */}
        <p className="text-white/80 mt-4 text-sm md:text-xl max-w-2xl animate-fade-up delay-200">
          Manage faults, repairs, technicians and reports in one place
        </p>

        {/* BUTTON */}
        <Link
          to="/signin"
          className="mt-8 px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105 animate-fade-up delay-500"
        >
          Get Started
        </Link>

      </div>
    </div>
  );
}