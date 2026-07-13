import { BiNetworkChart } from "react-icons/bi";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { supabase } from "../src/supabaseClient";

// CreateFaultPage enables technicians to capture fault details, upload images, and submit a report.
// It includes location detection, camera capture, Supabase upload, and backend fault creation.
export default function CreateFaultPage() {
  const navigate = useNavigate();
  const cameraVideoRef = useRef(null);

  const [locationName, setLocationName] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);

  const [faultType, setFaultType] = useState("Cable Damage");
  const [status, setStatus] = useState("Pending");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [beforeImage, setBeforeImage] = useState(null);
  const [afterImage, setAfterImage] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isSubmitHovered, setIsSubmitHovered] = useState(false);
  const [cameraMode, setCameraMode] = useState(null);
  const [cameraStream, setCameraStream] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [imageUploadProgress, setImageUploadProgress] = useState("");

  // Opens the device camera so the technician can capture before/after repair photos.
  const openCamera = async (mode) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (cameraVideoRef.current) cameraVideoRef.current.srcObject = stream;
      setCameraStream(stream);
      setCameraMode(mode);
      setIsCameraOpen(true);
      setCameraError("");
    } catch (error) {
      console.error("Camera permission denied or unavailable", error);
      setCameraError("Camera access denied or unavailable.");
    }
  };

  // Stops any active camera stream and resets the camera view state.
  const closeCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
    }
    setCameraStream(null);
    setCameraMode(null);
    setIsCameraOpen(false);
    setCameraError("");
  };

  // Captures the current camera frame and stores it as the selected before/after image.
  const capturePhoto = () => {
    if (!cameraVideoRef.current) return;
    const video = cameraVideoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], `${cameraMode}-capture.jpg`, {
        type: "image/jpeg",
      });
      if (cameraMode === "before") setBeforeImage(file);
      if (cameraMode === "after") setAfterImage(file);
      toast.success(`${cameraMode === "before" ? "Before" : "After"} image captured.`);
      closeCamera();
    }, "image/jpeg", 0.9);
  };

  // Clears the stored session and returns the user to the sign-in page.
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/signin");
  };

  // Uploads images to Supabase Storage and returns their public URLs.
  // If a photo is not provided, the related URL remains null.
  const uploadImagesToSupabase = async (beforeImg, afterImg) => {
    try {
      let beforeImageUrl = null;
      let afterImageUrl = null;

      if (beforeImg) {
        setImageUploadProgress("Uploading before image...");
        const beforeFileName = `before-${Date.now()}-${beforeImg.name}`;
        const { data: beforeData, error: beforeError } = await supabase.storage
          .from("fault-images")
          .upload(beforeFileName, beforeImg, {
            cacheControl: "3600",
            upsert: false,
          });

        if (beforeError) {
          throw new Error(`Before image upload failed: ${beforeError.message}`);
        }

        const { data: beforeUrlData } = supabase.storage
          .from("fault-images")
          .getPublicUrl(beforeFileName);

        beforeImageUrl = beforeUrlData?.publicUrl;
      }

      if (afterImg) {
        setImageUploadProgress("Uploading after image...");
        const afterFileName = `after-${Date.now()}-${afterImg.name}`;
        const { data: afterData, error: afterError } = await supabase.storage
          .from("fault-images")
          .upload(afterFileName, afterImg, {
            cacheControl: "3600",
            upsert: false,
          });

        if (afterError) {
          throw new Error(`After image upload failed: ${afterError.message}`);
        }

        const { data: afterUrlData } = supabase.storage
          .from("fault-images")
          .getPublicUrl(afterFileName);

        afterImageUrl = afterUrlData?.publicUrl;
      }

      setImageUploadProgress("");
      return { beforeImageUrl, afterImageUrl };
    } catch (error) {
      setImageUploadProgress("");
      throw error;
    }
  };

  // Retrieves the user's current coordinates and resolves them to a readable address.
  // This is used to automatically fill the fault location information.
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by this browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;

          setLatitude(lat);
          setLongitude(lon);

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
          );
          const data = await response.json();
          setLocationName(data.display_name);
        } catch (error) {
          console.error(error);
          toast.error("Unable to retrieve location.");
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error(error);
        toast.error("Unable to retrieve location.");
        setLocationLoading(false);
      }
    );
  };

  useEffect(() => {
    getCurrentLocation();

    try {
      const storedUser = localStorage.getItem("user");
      setCurrentUser(storedUser ? JSON.parse(storedUser) : null);
    } catch {
      setCurrentUser(null);
    }
  }, []);

  // Reset the fault creation form fields while preserving default default values.
  const handleCancel = () => {
    setFaultType("Cable Damage");
    setStatus("Pending");
    setDate("");
    setDescription("");
    setBeforeImage(null);
    setAfterImage(null);
  };

  // Submit the completed fault report to the backend API.
  // Includes optional image uploads and session-based authentication.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!faultType || !status || !date || !description) {
      toast.error("Please complete all required fields.");
      return;
    }

    const storedUser = localStorage.getItem("user");
    const currentUser = storedUser ? JSON.parse(storedUser) : null;

    setSubmitLoading(true);

    try {
      // Upload images to Supabase
      const { beforeImageUrl, afterImageUrl } = await uploadImagesToSupabase(
        beforeImage,
        afterImage
      );

      const reporterName = `${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() || null;

      const payload = {
        faultType,
        status,
        description,
        location: {
          locationName,
          latitude: latitude ? Number(latitude) : null,
          longitude: longitude ? Number(longitude) : null,
        },
        technician: currentUser?._id || currentUser?.id || null,
        employeeId: currentUser?.employeeId || null,
        employeeName: reporterName,
        userId: currentUser?._id || currentUser?.id || null,
        beforeImageUrl,
        afterImageUrl,
        resolutionDate: date || null,
        repairSubmittedByName: reporterName,
        repairSubmittedById: currentUser?.employeeId || currentUser?._id || currentUser?.id || null,
      };

      const token = localStorage.getItem("token");

      await axios.post("http://localhost:5000/api/faults", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success("Fault submitted successfully with images.");
      handleCancel();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || error.message || "Failed to submit fault. Please try again."
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[linear-gradient(-45deg,#023EBA,#064E3B,#0A2342)] bg-[length:400%_400%] animate-gradient ">
      <nav className="w-full h-[70px] flex items-center justify-between px-6 bg-white/10 backdrop-blur-md shadow-md fixed top-0 left-0 z-10">
        <div className="flex items-center">
          <img src="/SLTLogo.png" alt="SLT Mobitel Logo" className="h-[45px]" />
        </div>
        <div className="text-white font-semibold text-lg flex items-center gap-2">
          <BiNetworkChart /> NF Logger System
        </div>
        <div className="flex items-center gap-3">
          {currentUser && (
            <div className="hidden md:flex flex-col text-right text-white/90">
              <span className="font-semibold">
                {`${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() || "User"}
              </span>
              <span className="text-xs text-white/70">
                Employee ID: {currentUser.employeeId || "N/A"}
              </span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="w-full flex-1 pt-[110px] px-6 pb-10">
        <h1 className="text-3xl font-bold text-white mx-10">Create Fault Record</h1>
        <p className="text-white/70 mt-2 mx-10">Submit network fault repair information</p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8 mx-10">
          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="bg-white/10 p-6 rounded-3xl">
              <h2 className="text-white text-2xl mb-5">Fault Details</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <select
                  value={faultType}
                  onChange={(e) => setFaultType(e.target.value)}
                  className="p-3 rounded-xl bg-white/10 text-white"
                >
                  <option className="text-sky-950">Cable Damage</option>
                  <option className="text-sky-950">Fiber Cut</option>
                  <option className="text-sky-950">Equipment Failure</option>
                  <option className="text-sky-950">Tree Damage</option>
                  <option className="text-sky-950">Water/Flood Damage</option>
                  <option className="text-sky-950">Signal Failure</option>
                  <option className="text-sky-950">Other</option>
                </select>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="p-3 rounded-xl bg-white/10 text-white"
                >
                  <option className="text-sky-950">Pending</option>
                  <option className="text-sky-950">In Progress</option>
                  <option className="text-sky-950">Completed</option>
                </select>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="p-3 rounded-xl bg-white/10 text-white"
                />
              </div>
              <textarea
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Fault Description"
                className="w-full mt-4 p-4 rounded-xl bg-white/10 text-white"
              />
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/10 p-6">
              <h2 className="text-2xl text-white font-semibold mb-6">Repair Images</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-white/70 text-sm block mb-2">Before Repair</label>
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
                          <p className="mt-2 font-medium">Upload Before Image</p>
                          <p className="text-xs text-white/40">Tap to use camera or choose file</p>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => setBeforeImage(e.target.files[0])}
                    />
                  </label>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openCamera("before")}
                      className="px-3 py-2 rounded-xl bg-cyan-500 text-white hover:bg-cyan-600 transition"
                    >
                      Capture with Camera
                    </button>
                    <span className="text-xs text-white/50">Phone will ask camera permission</span>
                  </div>
                </div>
                <div>
                  <label className="text-white/70 text-sm block mb-2">After Repair</label>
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
                          <p className="mt-2 font-medium">Upload After Image</p>
                          <p className="text-xs text-white/40">Tap to use camera or choose file</p>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => setAfterImage(e.target.files[0])}
                    />
                  </label>
                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openCamera("after")}
                      className="px-3 py-2 rounded-xl bg-cyan-500 text-white hover:bg-cyan-600 transition"
                    >
                      Capture with Camera
                    </button>
                    <span className="text-xs text-white/50">Phone will ask camera permission</span>
                  </div>
                </div>
              </div>
            </div>

            {isCameraOpen && (
              <div className="bg-black/70 fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="w-full max-w-xl rounded-3xl bg-white p-5 shadow-2xl">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-slate-900">
                        Capture {cameraMode === "before" ? "Before" : "After"} Image
                      </h3>
                      <p className="text-sm text-slate-500">
                        Allow camera access and tap Capture when ready.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closeCamera}
                      className="text-slate-500 hover:text-slate-900"
                    >
                      Close
                    </button>
                  </div>

                  {cameraError ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
                      {cameraError}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <video
                        ref={cameraVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-[280px] rounded-3xl bg-slate-900 object-cover"
                      />
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={capturePhoto}
                          className="flex-1 rounded-xl bg-cyan-500 px-4 py-3 text-white hover:bg-cyan-600"
                        >
                          Capture Photo
                        </button>
                        <button
                          type="button"
                          onClick={closeCamera}
                          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-700 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          <div className="flex flex-col gap-8">
            <div className="bg-white/10 p-6 rounded-3xl">
              <h2 className="text-white text-2xl mb-4">Current Location</h2>
              <div className="bg-white/5 p-4 rounded-xl text-white">
                {locationLoading ? (
                  <p>📍 Detecting location...</p>
                ) : (
                  <p>{locationName || "Location not available"}</p>
                )}
              </div>
              <button
                type="button"
                onClick={getCurrentLocation}
                className="w-full mt-4 p-3 bg-cyan-500 rounded-xl text-white hover:bg-cyan-600 transition"
              >
                Refresh Location
              </button>
            </div>

            <div className="bg-white/10 p-6 rounded-3xl">
              <h2 className="text-white text-2xl mb-4">Technician Details</h2>
              <div className="rounded-xl bg-white/10 p-3 text-white">
                <p className="font-semibold">
                  {`${currentUser?.firstName || ""} ${currentUser?.lastName || ""}`.trim() || "Logged-in user"}
                </p>
                <p className="text-sm text-white/70 mt-1">
                  Employee ID: {currentUser?.employeeId || "N/A"}
                </p>
                
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 p-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onMouseEnter={() => setIsSubmitHovered(true)}
                  onMouseLeave={() => setIsSubmitHovered(false)}
                  className="flex-1 p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 hover:ring-2 hover:ring-blue-300 transition disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={submitLoading}
                >
                  {submitLoading ? (imageUploadProgress || "Submitting...") : "Submit"}
                </button>
              </div>
              {isSubmitHovered && (
                <p className="text-xs text-cyan-200">Ready to submit fault once clicked.</p>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
