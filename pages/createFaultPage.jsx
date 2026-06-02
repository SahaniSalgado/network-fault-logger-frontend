import { BiNetworkChart } from "react-icons/bi";

export default function CreateFaultPage() {
    return (
        <div>

            <div className="min-h-screen flex flex-col bg-[linear-gradient(-45deg,#023EBA,#064E3B,#0A2342)] bg-[length:400%_400%] animate-gradient">

                {/* NAVBAR */}
                <nav className="w-full h-[70px] flex items-center justify-between px-6 bg-white/10 backdrop-blur-md shadow-md fixed top-0 left-0 z-10">

                    {/* Logo */}
                    <div className="flex items-center">
                        <img
                            src="/SLTLogo.png"
                            alt="SLT Mobitel Logo"
                            className="h-[45px] object-contain"
                        />
                    </div>

                    <div className="text-white font-semibold text-lg flex items-center gap-2">
                       <BiNetworkChart/> NF Logger System
                    </div>

                </nav>

                {/* PAGE CONTENT */}
                <div className="w-full flex-1 pt-[110px] px-6 pb-10">

                    {/* PAGE HEADER */}
                    <div className="mb-8">

                        <h1 className="text-4xl font-bold text-white">
                            Create Fault Record
                        </h1>

                        <p className="text-white/70 mt-2">
                            Submit network fault repair information
                        </p>

                    </div>

                    {/* MAIN GRID */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* LEFT SIDE */}
                        <div className="lg:col-span-2 flex flex-col gap-8">

                            {/* FAULT DETAILS */}
                            <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/10 p-6">

                                <h2 className="text-2xl text-white font-semibold mb-6">
                                    Fault Details
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                    {/* Fault Type */}
                                    <div>
                                        <label className="text-white/70 text-sm">
                                            Fault Type
                                        </label>

                                        <select className="w-full h-[50px] mt-2 rounded-xl px-4 bg-white/10 border border-white/20 text-white outline-none">

                                            <option className="text-black">
                                                Cable Damage
                                            </option>

                                            <option className="text-black">
                                                Fiber Cut
                                            </option>

                                            <option className="text-black">
                                                Signal Failure
                                            </option>

                                        </select>
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <label className="text-white/70 text-sm">
                                            Status
                                        </label>

                                        <select className="w-full h-[50px] mt-2 rounded-xl px-4 bg-white/10 border border-white/20 text-white outline-none">

                                            <option className="text-black">
                                                Pending
                                            </option>

                                            <option className="text-black">
                                                Completed
                                            </option>

                                        </select>
                                    </div>

                                    {/* Repair Date */}
                                    <div>
                                        <label className="text-white/70 text-sm">
                                            Repair Date
                                        </label>

                                        <input
                                            type="date"
                                            className="w-full h-[50px] mt-2 rounded-xl px-4 bg-white/10 border border-white/20 text-white outline-none"
                                        />
                                    </div>

                                </div>

                                {/* DESCRIPTION */}
                                <div className="mt-5">

                                    <label className="text-white/70 text-sm">
                                        Fault Description
                                    </label>

                                    <textarea
                                        rows="5"
                                        placeholder="Describe the fault..."
                                        className="w-full mt-2 rounded-2xl p-4 bg-white/10 border border-white/20 text-white outline-none resize-none"
                                    ></textarea>

                                </div>

                            </div>

                            {/* IMAGE UPLOAD */}
                            <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/10 p-6">

                                <h2 className="text-2xl text-white font-semibold mb-6">
                                    Repair Images
                                </h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                    {/* BEFORE IMAGE */}
                                    <div>

                                        <label className="text-white/70 text-sm">
                                            Before Repair
                                        </label>

                                        <div className="mt-2 h-[180px] border-2 border-dashed border-white/20 rounded-2xl flex items-center justify-center text-white/60">
                                            <input type="file" />
                                        </div>

                                    </div>

                                    {/* AFTER IMAGE */}
                                    <div>

                                        <label className="text-white/70 text-sm">
                                            After Repair
                                        </label>

                                        <div className="mt-2 h-[180px] border-2 border-dashed border-white/20 rounded-2xl flex items-center justify-center text-white/60">
                                            <input type="file" />
                                        </div>

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* RIGHT SIDE */}
                        <div className="flex flex-col gap-8">

                            {/* GPS LOCATION */}
                            <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/10 p-6">

                                <h2 className="text-2xl text-white font-semibold mb-6">
                                    GPS Location
                                </h2>

                                <div className="flex flex-col gap-5">

                                    <div>
                                        <label className="text-white/70 text-sm">
                                            Latitude
                                        </label>

                                        <input
                                            type="text"
                                            placeholder="Latitude"
                                            className="w-full h-[50px] mt-2 rounded-xl px-4 bg-white/10 border border-white/20 text-white outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-white/70 text-sm">
                                            Longitude
                                        </label>

                                        <input
                                            type="text"
                                            placeholder="Longitude"
                                            className="w-full h-[50px] mt-2 rounded-xl px-4 bg-white/10 border border-white/20 text-white outline-none"
                                        />
                                    </div>

                                    <button className="w-full h-[50px] rounded-xl bg-cyan-500 hover:bg-cyan-400 transition-all font-semibold text-white">
                                        Get Current Location
                                    </button>

                                </div>

                            </div>

                            {/* TECHNICIAN DETAILS */}
                            <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/10 p-6">

                                <h2 className="text-2xl text-white font-semibold mb-6">
                                    Technician Details
                                </h2>

                                <div className="flex flex-col gap-5">

                                    <div>
                                        <label className="text-white/70 text-sm">
                                            Technician Name
                                        </label>

                                        <input
                                            type="text"
                                            placeholder="Enter Technician Name"
                                            className="w-full h-[50px] mt-2 rounded-xl px-4 bg-white/10 border border-white/20 text-white outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-white/70 text-sm">
                                            Employee ID
                                        </label>

                                        <input
                                            type="text"
                                            placeholder="Enter Employee ID"
                                            className="w-full h-[50px] mt-2 rounded-xl px-4 bg-white/10 border border-white/20 text-white outline-none"
                                        />
                                    </div>

                                </div>

                            </div>

                            {/* ACTION BUTTONS */}
                            <div className="flex gap-4">

                                <button className="flex-1 h-[50px] rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-all">
                                    Cancel
                                </button>

                                <button className="flex-1 h-[50px] rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 transition-all">
                                    Submit
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    )
}