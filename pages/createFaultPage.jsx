import { BiCamera, BiNetworkChart } from "react-icons/bi";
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

  const [activeTab, setActiveTab] = useState("log");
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
  const [myInProgressFaults, setMyInProgressFaults] = useState([]);
  const [inProgressLoading, setInProgressLoading] = useState(false);
  const [expandedFaultId, setExpandedFaultId] = useState(null);
  const [completionAfterImages, setCompletionAfterImages] = useState({});
  const [completionNotes, setCompletionNotes] = useState({});
  const [completingFaultId, setCompletingFaultId] = useState(null);

  const formatDateTime = (value) => {
    if (!value) return "Not recorded";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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

      if (typeof cameraMode === "string" && cameraMode.startsWith("complete-after:")) {
        const faultId = cameraMode.split(":")[1];
        if (faultId) {
          setCompletionImage(faultId, file);
          toast.success("After image captured.");
        }
        closeCamera();
        return;
      }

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

  // Fetch only the signed-in technician's faults that are currently in progress.
  const fetchMyInProgressFaults = async () => {
    if (!currentUser?.employeeId) {
      setMyInProgressFaults([]);
      return;
    }

    try {
      setInProgressLoading(true);
      const token = localStorage.getItem("token");
      const query = new URLSearchParams({
        techEmployeeId: currentUser.employeeId,
        status: "In Progress",
      });

      const res = await fetch(`http://localhost:5000/api/faults?${query.toString()}`, {
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {},
      });

      if (!res.ok) {
        throw new Error(`Failed to load in-progress faults (${res.status})`);
      }

      const payload = await res.json();
      const faults = Array.isArray(payload) ? payload : payload.faults ?? [];

      faults.sort((a, b) => {
        const aTime = new Date(a.createdAt || a.updatedAt || 0).getTime();
        const bTime = new Date(b.createdAt || b.updatedAt || 0).getTime();
        return bTime - aTime;
      });

      setMyInProgressFaults(faults);
    } catch (error) {
      console.error(error);
      toast.error("Unable to load your in-progress faults.");
      setMyInProgressFaults([]);
    } finally {
      setInProgressLoading(false);
    }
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

  useEffect(() => {
    if (currentUser?.employeeId) {
      fetchMyInProgressFaults();
    }
  }, [currentUser]);

  useEffect(() => {
    if (activeTab === "inProgress" && currentUser?.employeeId) {
      fetchMyInProgressFaults();
    }
  }, [activeTab]);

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
      fetchMyInProgressFaults();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || error.message || "Failed to submit fault. Please try again."
      );
    } finally {
      setSubmitLoading(false);
    }
  };

  const setCompletionImage = (faultId, file) => {
    if (!file) return;
    setCompletionAfterImages((prev) => ({
      ...prev,
      [faultId]: file,
    }));
  };

  const setCompletionNote = (faultId, value) => {
    setCompletionNotes((prev) => ({
      ...prev,
      [faultId]: value,
    }));
  };

  // Upload completion image, then mark the selected in-progress fault as completed.
  const markFaultAsCompleted = async (fault) => {
    const faultId = fault?._id;
    const completionImage = completionAfterImages[faultId];
    const repairNote = (completionNotes[faultId] || "").trim();

    if (!faultId) {
      toast.error("Fault ID is missing.");
      return;
    }

    if (!completionImage) {
      toast.error("Please add an after-repair image.");
      return;
    }

    if (!repairNote) {
      toast.error("Please add a repair note before completing.");
      return;
    }

    try {
      setCompletingFaultId(faultId);
      const token = localStorage.getItem("token");

      const { afterImageUrl } = await uploadImagesToSupabase(null, completionImage);

      await axios.patch(
        `http://localhost:5000/api/faults/${faultId}/complete`,
        {
          afterImageUrl,
          repairNote,
          resolutionDate: new Date().toISOString(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Fault marked as completed.");

      setCompletionAfterImages((prev) => {
        const next = { ...prev };
        delete next[faultId];
        return next;
      });

      setCompletionNotes((prev) => {
        const next = { ...prev };
        delete next[faultId];
        return next;
      });

      setExpandedFaultId(null);
      fetchMyInProgressFaults();
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to update fault as completed."
      );
    } finally {
      setCompletingFaultId(null);
      setImageUploadProgress("");
    }
  };

  const inProgressCount = myInProgressFaults.length;

  return (
    <div className="min-h-screen flex flex-col bg-[linear-gradient(-45deg,#023EBA,#064E3B,#0A2342)] bg-size-[400%_400%] animate-gradient ">
      <nav className="w-full h-17.5 flex items-center justify-between px-6 bg-white/10 backdrop-blur-md shadow-md fixed top-0 left-0 z-10">
        <div className="flex items-center">
          <img src="/SLTLogo.png" alt="SLT Mobitel Logo" className="h-11.25" />
        </div>
        <div className="hidden text-white font-semibold text-lg items-center gap-2 md:flex">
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

      <div className="w-full flex-1 pt-27.5 px-3 pb-10 sm:px-6">
        <div className="mx-2 border-b border-white/15 pb-2 flex items-center gap-6 sm:mx-10">
          <button
            type="button"
            onClick={() => setActiveTab("log")}
            className={`pb-2 text-lg font-semibold transition ${
              activeTab === "log" ? "text-white border-b-2 border-blue-500" : "text-white/65"
            }`}
          >
            Log new fault
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("inProgress")}
            className={`pb-2 text-lg font-semibold transition flex items-center gap-2 ${
              activeTab === "inProgress" ? "text-white border-b-2 border-blue-500" : "text-white/65"
            }`}
          >
            My in-progress faults
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-200">
              {inProgressCount}
            </span>
          </button>
        </div>

        {activeTab === "log" ? (
          <>
            <h1 className="text-3xl font-bold text-white mx-2 mt-6 sm:mx-10">Create Fault Record</h1>
            <p className="text-white/70 mt-2 mx-2 sm:mx-10">Submit network fault repair information</p>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8 mx-2 sm:mx-10">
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
                        <div className="h-55 border-2 border-dashed border-white/20 rounded-2xl overflow-hidden flex items-center justify-center hover:bg-white/5 transition-all">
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
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-500 text-white hover:bg-cyan-600 transition"
                        >
                          <BiCamera size={18} aria-hidden="true" />
                          <span>Capture</span>
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-white/70 text-sm block mb-2">After Repair</label>
                      <label className="cursor-pointer">
                        <div className="h-55 border-2 border-dashed border-white/20 rounded-2xl overflow-hidden flex items-center justify-center hover:bg-white/5 transition-all">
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
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-500 text-white hover:bg-cyan-600 transition"
                        >
                          <BiCamera size={18} aria-hidden="true" />
                          <span>Capture</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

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
          </>
        ) : (
          <div className="mt-8 mx-2 space-y-4 sm:mx-10">
          

            {inProgressLoading ? (
              <div className="rounded-xl border border-white/10 bg-white/10 p-6 text-white/80">
                Loading your in-progress faults...
              </div>
            ) : myInProgressFaults.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-white/10 p-6 text-white/80">
                You currently have no in-progress faults.
              </div>
            ) : (
              myInProgressFaults.map((fault) => {
                const isExpanded = expandedFaultId === fault._id;
                const selectedCompletionImage = completionAfterImages[fault._id];
                const isCompleting = completingFaultId === fault._id;
                const beforePreview = Array.isArray(fault.beforeImages)
                  ? fault.beforeImages[0]
                  : fault.beforeImageUrl;

                return (
                  <div
                    key={fault._id}
                    className="rounded-xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaultId(isExpanded ? null : fault._id)}
                      className="w-full flex items-center justify-between gap-4"
                    >
                      <div className="text-left md:hidden">
                        <p className="text-lg font-semibold text-white">
                          {fault.faultType || "Unknown fault"}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 md:hidden">
                        <span className="rounded-full bg-amber-500/20 px-3 py-1.5 text-amber-200 text-xs font-semibold">
                          In progress
                        </span>
                        <span className="text-white/85 text-sm font-medium">
                          {isExpanded ? "Hide" : "View"}
                        </span>
                      </div>

                      <div className="hidden items-center gap-4 md:flex">
                        <div className="text-left">
                          <p className="text-lg font-semibold text-white">
                            {fault.faultType || "Unknown fault"}
                          </p>
                          <p className="mt-1 text-white/75">
                            {fault.location?.locationName || "Location not available"}
                          </p>
                        </div>

                        <span className="rounded-full bg-amber-500/20 px-4 py-2 text-amber-200 text-sm font-semibold">
                          In progress
                        </span>
                      </div>

                      <span className="text-white/70 text-2xl">{isExpanded ? "⌃" : "⌄"}</span>
                    </button>

                    {isExpanded && (
                      <div className="mt-5 grid gap-5 lg:grid-cols-2">
                        <div className="rounded-2xl border border-white/10 bg-slate-900/30 p-4">
                          <h3 className="text-white text-xl font-semibold">Fault Summary</h3>
                          <p className="text-white/70 mt-2">Created: {formatDateTime(fault.createdAt)}</p>
                          <p className="text-white/70 mt-1">Updated: {formatDateTime(fault.updatedAt)}</p>
                          <p className="text-white/80 mt-3">
                            {fault.description || "No description available."}
                          </p>

                          {beforePreview ? (
                            <a href={beforePreview} target="_blank" rel="noreferrer" className="block mt-4">
                              <img
                                src={beforePreview}
                                alt="Before repair evidence"
                                className="h-64 w-full rounded-xl bg-slate-950/40 object-contain p-2"
                              />
                            </a>
                          ) : null}
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-slate-900/30 p-4">
                          <h3 className="text-white text-xl font-semibold">Complete This Fault</h3>
                          <p className="text-white/70 mt-2 text-sm">
                            Capture a new after image via camera, or choose a file, then add a repair note.
                          </p>

                          <div className="mt-4 rounded-xl border-2 border-dashed border-white/20 p-3">
                            {selectedCompletionImage ? (
                              <img
                                src={URL.createObjectURL(selectedCompletionImage)}
                                alt="Completion preview"
                                className="h-44 w-full rounded-lg object-cover"
                              />
                            ) : (
                              <div className="h-44 flex items-center justify-center text-white/60">
                                No after image selected
                              </div>
                            )}
                          </div>

                          <div className="mt-3 flex flex-wrap gap-3">
                            <button
                              type="button"
                              onClick={() => openCamera(`complete-after:${fault._id}`)}
                              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-white hover:bg-cyan-600"
                            >
                              <BiCamera size={18} aria-hidden="true" />
                              <span>Capture</span>
                            </button>

                            <label
                              htmlFor={`file-${fault._id}`}
                              className="cursor-pointer rounded-xl bg-white/15 px-4 py-2 text-white hover:bg-white/25"
                            >
                              Choose File
                            </label>
                            <input
                              id={`file-${fault._id}`}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => setCompletionImage(fault._id, e.target.files?.[0])}
                            />
                          </div>

                          <textarea
                            rows="4"
                            value={completionNotes[fault._id] || ""}
                            onChange={(e) => setCompletionNote(fault._id, e.target.value)}
                            placeholder="Add repair note"
                            className="mt-4 w-full rounded-xl bg-white/10 p-3 text-white outline-none"
                          />

                          <button
                            type="button"
                            onClick={() => markFaultAsCompleted(fault)}
                            disabled={isCompleting}
                            className="mt-4 w-full rounded-xl bg-green-600 px-4 py-3 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isCompleting
                              ? imageUploadProgress || "Submitting completion..."
                              : "Submit and mark as completed"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {isCameraOpen && (
          <div className="bg-black/70 fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-xl rounded-3xl bg-white p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">
                    Capture {typeof cameraMode === "string" && cameraMode.startsWith("complete-after:") ? "After" : cameraMode === "before" ? "Before" : "After"} Image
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
                    className="w-full h-70 rounded-3xl bg-slate-900 object-cover"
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
    </div>
  );
}
