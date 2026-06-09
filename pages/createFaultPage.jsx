import { BiNetworkChart } from "react-icons/bi";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";


export default function CreateFaultPage() {
    const navigate = useNavigate();

    // LOCATION STATES
    const [locationName, setLocationName] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [locationLoading, setLocationLoading] = useState(false);
    const [beforeImage, setBeforeImage] = useState(null);
    const [afterImage, setAfterImage] = useState(null);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        navigate("/signin");
    };

    // GET LOCATION FUNCTION
    const getCurrentLocation = () => {

        if (!navigator.geolocation) {
            alert("Geolocation is not supported by this browser.");
            return;
        }

        setLocationLoading(true);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;

                    // store coordinates
                    setLatitude(lat);
                    setLongitude(lon);

                    // reverse geocoding
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
                    );

                    const data = await response.json();

                    setLocationName(data.display_name);

                } catch (error) {
                    console.error(error);
                }

                setLocationLoading(false);
            },
            (error) => {
                console.error(error);
                alert("Unable to retrieve location.");
                setLocationLoading(false);
            }
        );
    };

    // AUTO FETCH ON PAGE LOAD
    useEffect(() => {
        getCurrentLocation();
    }, []);

    return (
        <div className="min-h-screen flex flex-col bg-[linear-gradient(-45deg,#023EBA,#064E3B,#0A2342)] bg-[length:400%_400%] animate-gradient ">

            {/* NAVBAR */}
            <nav className="w-full h-[70px] flex items-center justify-between px-6 bg-white/10 backdrop-blur-md shadow-md fixed top-0 left-0 z-10">

                <div className="flex items-center">
                    <img
                        src="/SLTLogo.png"
                        alt="SLT Mobitel Logo"
                        className="h-[45px]"
                    />
                </div>

                <div className="text-white font-semibold text-lg flex items-center gap-2">
                    <BiNetworkChart /> NF Logger System
                </div>

                <button
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 transition"
                >
                    Logout
                </button>

            </nav>

            {/* CONTENT */}
            <div className="w-full flex-1 pt-[110px] px-6 pb-10">

                <h1 className="text-3xl font-bold text-white mx-10">
                    Create Fault Record
                </h1>

                <p className="text-white/70 mt-2 mx-10">
                    Submit network fault repair information
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8 mx-10">

                    {/* LEFT SIDE */}
                    <div className="lg:col-span-2 flex flex-col gap-8">

                        {/* FAULT DETAILS */}
                        <div className="bg-white/10 p-6 rounded-3xl">

                            <h2 className="text-white text-2xl mb-5">
                                Fault Details
                            </h2>

                            <div className="grid md:grid-cols-2 gap-4">

                                <select className="p-3 rounded-xl bg-white/10 text-white">
                                    <option className="text-sky-950">Cable Damage</option>
                                    <option className="text-sky-950">Fiber Cut</option>
                                    <option className="text-sky-950">Signal Failure</option>
                                </select>

                                <select className="p-3 rounded-xl bg-white/10 text-white">
                                    <option className="text-sky-950">Pending</option>
                                    <option className="text-sky-950">Completed</option>
                                </select>

                                <input type="date" className="p-3 rounded-xl bg-white/10 text-white" />

                            </div>

                            <textarea
                                rows="5"
                                placeholder="Fault Description"
                                className="w-full mt-4 p-4 rounded-xl bg-white/10 text-white"
                            />

                        </div>


                        {/* IMAGES */}
                        <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/10 p-6">

    <h2 className="text-2xl text-white font-semibold mb-6">
        Repair Images
    </h2>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* BEFORE IMAGE */}
        <div>
            <label className="text-white/70 text-sm block mb-2">
                Before Repair
            </label>

            <label className="cursor-pointer">

                <div className="h-[220px] border-2 border-dashed border-white/20 rounded-2xl overflow-hidden flex items-center justify-center hover:bg-white/5 transition-all">

                    {beforeImage ? (
                        <img
                            src={URL.createObjectURL(beforeImage)}
                            alt="Before Repair"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="flex flex-col items-center text-white/60">
                            <span className="text-5xl">📷</span>
                            <p className="mt-2 font-medium">
                                Upload Before Image
                            </p>
                            <p className="text-xs text-white/40">
                                Click to select image
                            </p>
                        </div>
                    )}

                </div>

                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setBeforeImage(e.target.files[0])}
                />

            </label>
        </div>

        {/* AFTER IMAGE */}
        <div>
            <label className="text-white/70 text-sm block mb-2">
                After Repair
            </label>

            <label className="cursor-pointer">

                <div className="h-[220px] border-2 border-dashed border-white/20 rounded-2xl overflow-hidden flex items-center justify-center hover:bg-white/5 transition-all">

                    {afterImage ? (
                        <img
                            src={URL.createObjectURL(afterImage)}
                            alt="After Repair"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="flex flex-col items-center text-white/60">
                            <span className="text-5xl">📷</span>
                            <p className="mt-2 font-medium">
                                Upload After Image
                            </p>
                            <p className="text-xs text-white/40">
                                Click to select image
                            </p>
                        </div>
                    )}

                </div>

                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setAfterImage(e.target.files[0])}
                />

            </label>
        </div>

    </div>

</div>

                        




                    </div>

                    {/* RIGHT SIDE */}
                    <div className="flex flex-col gap-8">

                        {/* LOCATION */}
                        <div className="bg-white/10 p-6 rounded-3xl">

                            <h2 className="text-white text-2xl mb-4">
                                Current Location
                            </h2>

                            <div className="bg-white/5 p-4 rounded-xl text-white">

                                {locationLoading ? (
                                    <p>📍 Detecting location...</p>
                                ) : (
                                    <p>{locationName || "Location not available"}</p>
                                )}

                            </div>

                            <button
                                onClick={getCurrentLocation}
                                className="w-full mt-4 p-3 bg-cyan-500 rounded-xl text-white"
                            >
                                Refresh Location
                            </button>

                        </div>

                        {/* TECHNICIAN */}
                        <div className="bg-white/10 p-6 rounded-3xl">

                            <h2 className="text-white text-2xl mb-4">
                                Technician Details
                            </h2>

                            <input
                                placeholder="Name"
                                className="w-full p-3 mb-3 rounded-xl bg-white/10 text-white"
                            />

                            <input
                                placeholder="Employee ID"
                                className="w-full p-3 rounded-xl bg-white/10 text-white"
                            />

                        </div>

                        {/* ACTION */}
                        <div className="flex gap-3">

                            <button className="flex-1 p-3 bg-white/10 text-white rounded-xl">
                                Cancel
                            </button>

                            <button className="flex-1 p-3 bg-blue-600 text-white rounded-xl">
                                Submit
                            </button>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}