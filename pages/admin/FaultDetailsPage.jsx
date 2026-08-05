import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in react-leaflet.
// This patch ensures the Leaflet map loads standard marker assets from CDN.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Format date to user-friendly format
const formatDate = (dateString) => {
  if (!dateString) return "Not recorded";
  const date = new Date(dateString);
  if (isNaN(date)) return dateString;
  
  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };
  return date.toLocaleDateString("en-US", options);
};

export default function FaultDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fault, setFault] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFault = async () => {
      try {
        setLoading(true);
        const res = await fetch(`http://localhost:5000/api/faults/${id}`);
        const data = await res.json();
        setFault(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchFault();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="w-full min-h-screen p-3 text-white md:p-6">
        <p className="text-white/70">Loading fault details...</p>
      </div>
    );
  }

  if (!fault) {
    return (
      <div className="w-full min-h-screen p-3 text-white md:p-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
        >
          <FaArrowLeft /> Back
        </button>
        <p className="text-white/70">Fault details could not be loaded.</p>
      </div>
    );
  }

  const reporterName = fault.reporterName || fault.employeeName || fault.submittedByName || "Pending";
  const reporterEmployeeId = fault.reporterEmployeeId || fault.employeeId || "N/A";
  const technicianName = fault.technicianName || fault.repairSubmittedByName || fault.submittedByName || "Pending";
  const resolutionDate = formatDate(fault.resolutionDate || fault.updatedAt);
  const beforeImages = Array.isArray(fault.beforeImages) ? fault.beforeImages : [fault.beforeImageUrl].filter(Boolean);
  const afterImages = Array.isArray(fault.afterImages) ? fault.afterImages : [fault.afterImageUrl].filter(Boolean);
  const locationName = fault.location?.locationName || "Not provided";
  const coordinates = fault.location?.latitude && fault.location?.longitude
    ? `${fault.location.latitude}, ${fault.location.longitude}`
    : "Not available";
  const hasCoordinates = fault.location?.latitude && fault.location?.longitude;

  return (
    <div className="w-full min-h-screen p-3 text-white md:p-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
      >
        <FaArrowLeft /> Back to fault records
      </button>

      <div className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-blue-200">Fault Details</p>
            <h1 className="text-3xl font-semibold">{fault.faultType || "Unknown fault"}</h1>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm ${fault.status === "Completed" || fault.status === "Resolved" ? "bg-green-500/20 text-green-200" : "bg-yellow-500/20 text-yellow-200"}`}>
            {fault.status || "Pending"}
          </span>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
              <h2 className="mb-4 text-xl font-semibold">Report Information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-white/60">Reporter Name</p>
                  <p className="font-medium">{reporterName}</p>
                </div>
                <div>
                  <p className="text-sm text-white/60">Employee ID</p>
                  <p className="font-medium">{reporterEmployeeId}</p>
                </div>
                <div>
                  <p className="text-sm text-white/60">Fault Type</p>
                  <p className="font-medium">{fault.faultType || "Not specified"}</p>
                </div>
                <div>
                  <p className="text-sm text-white/60">Status</p>
                  <p className="font-medium">{fault.status || "Pending"}</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
              <h2 className="mb-4 text-xl font-semibold">Issue Details</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-white/60">Fault Description</p>
                  <p className="leading-7 text-white/90">{fault.description || "No description provided."}</p>
                </div>
                <div>
                  <p className="text-sm text-white/60">Location / GPS</p>
                  <p className="font-medium">{locationName}</p>
                  <p className="text-sm text-white/70">{coordinates}</p>
                </div>
              </div>
            </section>

            {hasCoordinates && (
              <section className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
                <h2 className="mb-4 text-xl font-semibold">Fault Location Map</h2>
                <div className="rounded-xl overflow-hidden h-80">
                  <MapContainer
                    center={[fault.location.latitude, fault.location.longitude]}
                    zoom={15}
                    style={{ height: "100%", width: "100%" }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <Marker position={[fault.location.latitude, fault.location.longitude]}>
                      <Popup>
                        <div className="text-center">
                          <p className="font-semibold">{locationName}</p>
                          <p className="text-sm text-gray-600">
                            {fault.location.latitude.toFixed(4)}, {fault.location.longitude.toFixed(4)}
                          </p>
                        </div>
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
              <h2 className="mb-4 text-xl font-semibold">Repair Details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-white/60">Technician</p>
                  <p className="font-medium">{technicianName}</p>
                </div>
                <div>
                  <p className="text-sm text-white/60">Resolution Date</p>
                  <p className="font-medium">{resolutionDate}</p>
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
              <h2 className="mb-4 text-xl font-semibold">Fault Images</h2>
              {beforeImages.length > 0 ? (
                <div className="grid gap-3">
                  {beforeImages.map((image, index) => (
                    <a key={`${image}-${index}`} href={image} target="_blank" rel="noreferrer">
                      <img src={image} alt={`Before repair ${index + 1}`} className="h-48 w-full rounded-xl object-cover" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-white/60">No before-repair images uploaded.</p>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
              <h2 className="mb-4 text-xl font-semibold">Repair Images</h2>
              {afterImages.length > 0 ? (
                <div className="grid gap-3">
                  {afterImages.map((image, index) => (
                    <a key={`${image}-${index}`} href={image} target="_blank" rel="noreferrer">
                      <img src={image} alt={`After repair ${index + 1}`} className="h-48 w-full rounded-xl object-cover" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-white/60">No after-repair images uploaded.</p>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
