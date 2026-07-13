import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const API_BASE = "http://localhost:5000/api";

// Reports calculates high-level analytics and displays a fault location map for admin review.
// It normalizes fault data, computes status and type summaries, and highlights risk areas.

function getAreaName(fault) {
  return (
    fault.location?.locationName || fault.locationName || fault.area || "Unknown Area"
  );
}

function getCoordinates(fault) {
  const lat = fault.latitude ?? fault.lat ?? fault.location?.latitude ?? fault.location?.lat;
  const lng = fault.longitude ?? fault.lng ?? fault.location?.longitude ?? fault.location?.lng;

  return {
    lat: typeof lat === "string" ? parseFloat(lat) : lat,
    lng: typeof lng === "string" ? parseFloat(lng) : lng,
  };
}

function hasCoordinates(coords) {
  return Number.isFinite(coords.lat) && Number.isFinite(coords.lng);
}

function getDistanceMeters(pointA, pointB) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const lat1 = toRadians(pointA.lat);
  const lon1 = toRadians(pointA.lng);
  const lat2 = toRadians(pointB.lat);
  const lon2 = toRadians(pointB.lng);
  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371000 * c;
}

function getFaultType(fault) {
  return fault.faultType || fault.type || "Unknown";
}

function normalizeStatus(status) {
  if (!status) return "Pending";
  const normalized = status.toString().toLowerCase();
  if (normalized.includes("complete") || normalized.includes("resolved")) return "Completed";
  if (normalized.includes("progress") || normalized.includes("in progress") || normalized.includes("ongoing") || normalized.includes("working")) return "In progress";
  if (normalized.includes("pending")) return "Pending";
  return status;
}

export default function Reports() {
  const [faults, setFaults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedType, setSelectedType] = useState(null);

  useEffect(() => {
    const fetchFaults = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE}/faults`);
        if (!response.ok) {
          throw new Error(`Unable to load faults (${response.status})`);
        }

        const data = await response.json();
        setFaults(Array.isArray(data) ? data : data.faults ?? []);
      } catch (fetchError) {
        console.error(fetchError);
        setError("Unable to load fault analytics from the backend. Please check the API server.");
      } finally {
        setLoading(false);
      }
    };

    fetchFaults();
  }, []);

  const analytics = useMemo(() => {
    const areaMap = {};
    const statusMap = { Completed: 0, Pending: 0, "In progress": 0, Other: 0 };
    const typeMap = {};
    let coordinateCount = 0;

    const normalizedFaults = faults.map((fault) => ({
      ...fault,
      status: normalizeStatus(fault.status),
      faultType: getFaultType(fault),
    }));

    normalizedFaults.forEach((fault) => {
      const area = getAreaName(fault);
      const fixed = fault.status === "Completed";
      const coords = getCoordinates(fault);
      const coordsPresent = hasCoordinates(coords);

      if (!areaMap[area]) {
        areaMap[area] = {
          area,
          count: 0,
          completed: 0,
          latitude: null,
          longitude: null,
        };
      }

      areaMap[area].count += 1;
      if (fixed) {
        areaMap[area].completed += 1;
      }

      if (coordsPresent) {
        coordinateCount += 1;
        if (areaMap[area].latitude === null) {
          areaMap[area].latitude = coords.lat;
          areaMap[area].longitude = coords.lng;
        }
      }

      statusMap[fault.status] = (statusMap[fault.status] ?? 0) + 1;
      typeMap[fault.faultType] = (typeMap[fault.faultType] ?? 0) + 1;
    });

    const areaSummaries = Object.values(areaMap).map((entry) => ({
      ...entry,
      fixedRate: entry.count ? entry.completed / entry.count : 0,
    }));

    areaSummaries.sort((a, b) => b.count - a.count);

    const typeSummaries = Object.entries(typeMap)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);

    const totalFaults = faults.length;
    const completedCount = statusMap.Completed;
    const pendingCount = statusMap.Pending;
    const inProgressCount = statusMap["In progress"];
    const flaggedAreas = areaSummaries.filter((area) => area.count >= 50).length;

    return {
      areas: areaSummaries,
      topArea: areaSummaries[0] || null,
      totalFaults,
      totalCompleted: completedCount,
      totalPending: pendingCount,
      totalInProgress: inProgressCount,
      totalAreas: areaSummaries.length,
      flaggedAreas,
      coordinateCount,
      statusMap,
      typeSummaries,
      normalizedFaults,
    };
  }, [faults]);

  const statusTotal = analytics.totalFaults || 1;
  const completedRate = Math.round((analytics.totalCompleted / statusTotal) * 100);
  const pendingRate = Math.round((analytics.totalPending / statusTotal) * 100);
  const inProgressRate = Math.round((analytics.totalInProgress / statusTotal) * 100);

  const typeLocationSummaries = useMemo(() => {
    const grouped = analytics.normalizedFaults.reduce((acc, fault) => {
      const type = fault.faultType;
      if (!acc[type]) {
        acc[type] = {
          type,
          count: 0,
          locations: [],
        };
      }

      acc[type].count += 1;

      const locationName = getAreaName(fault);
      const existingLocation = acc[type].locations.find((entry) => entry.location === locationName);

      if (existingLocation) {
        existingLocation.count += 1;
      } else {
        acc[type].locations.push({ location: locationName, count: 1 });
      }

      return acc;
    }, {});

    return Object.values(grouped)
      .map((entry) => ({
        ...entry,
        locations: entry.locations.sort((a, b) => b.count - a.count),
      }))
      .sort((a, b) => b.count - a.count);
  }, [analytics.normalizedFaults]);

  const faultTypeBars = typeLocationSummaries.slice(0, 5);

  const locationMarkers = useMemo(() => {
    const points = analytics.normalizedFaults
      .map((fault) => {
        const coords = getCoordinates(fault);
        if (!hasCoordinates(coords)) return null;
        return {
          id: fault._id || fault.id || `${fault.locationName}-${fault.latitude}-${fault.longitude}`,
          location: getAreaName(fault),
          type: getFaultType(fault),
          status: fault.status,
          description: fault.description || fault.notes || "No description",
          coords,
        };
      })
      .filter(Boolean);

    return points.map((point) => {
      const otherCount = points.reduce((sum, other) => {
        if (other.id === point.id) return sum;
        return getDistanceMeters(point.coords, other.coords) <= 1000 ? sum + 1 : sum;
      }, 0);

      const nearbyCount = otherCount + 1;
      const risk = nearbyCount > 8 ? "high" : nearbyCount > 4 ? "medium" : "low";
      return {
        ...point,
        nearbyCount,
        risk,
      };
    });
  }, [analytics.normalizedFaults]);

  const highRiskAreas = useMemo(() => {
    return new Set(locationMarkers.filter((marker) => marker.risk === "high").map((marker) => marker.location)).size;
  }, [locationMarkers]);

  const recommendedAreas = useMemo(() => {
    const highRiskMarkers = locationMarkers.filter((marker) => marker.risk === "high");

    const grouped = highRiskMarkers.reduce((acc, marker) => {
      if (!acc[marker.location]) {
        acc[marker.location] = {
          area: marker.location,
          markerCount: 0,
          nearbyFaults: 0,
        };
      }

      acc[marker.location].markerCount += 1;
      acc[marker.location].nearbyFaults += marker.nearbyCount;
      return acc;
    }, {});

    return Object.values(grouped)
      .sort((a, b) => b.nearbyFaults - a.nearbyFaults || b.markerCount - a.markerCount)
      .slice(0, 4);
  }, [locationMarkers]);

  const mapCenter = locationMarkers.length
    ? locationMarkers.reduce(
        (acc, marker) => ({ lat: acc.lat + marker.coords.lat, lng: acc.lng + marker.coords.lng }),
        { lat: 0, lng: 0 }
      )
    : { lat: 0, lng: 0 };

  const mapCenterCoords = locationMarkers.length
    ? { lat: mapCenter.lat / locationMarkers.length, lng: mapCenter.lng / locationMarkers.length }
    : { lat: 0, lng: 0 };

  const flagRecommendation = analytics.topArea && analytics.topArea.count >= 5;
  const recommendationText = analytics.topArea
    ? flagRecommendation
      ? `Replace cable in ${analytics.topArea.area}. This area has high fault volume and needs immediate attention.`
      : `Monitor ${analytics.topArea.area} and keep the repair schedule under review as fault volume remains moderate.`
    : "No top area data available to provide a recommendation.";

  return (
    <div className="w-full min-h-screen p-8 text-white">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Reports & Analytics</h1>
        <p className="text-white/70 mt-2 max-w-3xl">
          Get a bird's-eye view of fault activity, status distribution, and area-level recommendations from your network fault data.
        </p>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 mb-6">
        <div className="rounded-3xl bg-slate-950/70 border border-white/10 p-5 shadow-sm">
          <p className="text-sm text-white/60">Total faults</p>
          <p className="mt-4 text-4xl font-semibold">{analytics.totalFaults}</p>
        </div>
        <div className="rounded-3xl bg-emerald-500/10 border border-emerald-400/20 p-5 shadow-sm">
          <p className="text-sm text-emerald-200">Completed</p>
          <p className="mt-4 text-4xl font-semibold text-emerald-100">{completedRate}%</p>
        </div>
        <div className="rounded-3xl bg-amber-500/10 border border-amber-400/20 p-5 shadow-sm">
          <p className="text-sm text-amber-200">Pending</p>
          <p className="mt-4 text-4xl font-semibold text-amber-100">{pendingRate}%</p>
        </div>
        <div className="rounded-3xl bg-sky-500/10 border border-sky-400/20 p-5 shadow-sm">
          <p className="text-sm text-sky-200">In progress</p>
          <p className="mt-4 text-4xl font-semibold text-sky-100">{inProgressRate}%</p>
        </div>
        <div className="rounded-3xl bg-rose-500/10 border border-rose-400/20 p-5 shadow-sm">
          <p className="text-sm text-rose-200">High risk areas</p>
          <p className="mt-4 text-4xl font-semibold text-rose-100">{highRiskAreas}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr] mb-6">
        <section className="rounded-3xl bg-white/10 p-6 border border-white/10 shadow-sm">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-semibold">Fault status distribution</h2>
              <p className="text-white/70 mt-2">Compare completed, pending, and in-progress faults.”</p>
            </div>
            <div className="text-right text-sm text-white/60">
              <div>Completed {completedRate}%</div>
              <div>Pending {pendingRate}%</div>
              <div>In progress {inProgressRate}%</div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="relative w-52 h-52 rounded-full bg-slate-950/70 ring-1 ring-white/10">
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(#2dd4bf 0 ${completedRate}%, #f59e0b ${completedRate}% ${completedRate + pendingRate}%, #38bdf8 ${completedRate + pendingRate}% 100%)`,
                }}
              />
              <div className="absolute inset-12 rounded-full bg-slate-950/90" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-sm uppercase tracking-[0.2em] text-white/50">Total</span>
                <span className="mt-2 text-3xl font-semibold">{analytics.totalFaults}</span>
                <span className="text-xs text-white/50">Faults</span>
              </div>
            </div>

            <div className="flex-1 space-y-4">
              {[
                { label: "Completed", value: completedRate, color: "bg-emerald-400", text: "text-emerald-200" },
                { label: "Pending", value: pendingRate, color: "bg-amber-400", text: "text-amber-200" },
                { label: "In progress", value: inProgressRate, color: "bg-sky-400", text: "text-sky-200" },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl bg-slate-950/50 p-4 border border-white/10">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-white/60">{item.label}</p>
                      <p className={`text-2xl font-semibold ${item.text}`}>{item.value}%</p>
                    </div>
                    <div className={`h-3 w-20 rounded-full ${item.color}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white/10 p-6 border border-white/10 shadow-sm">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-semibold">Faults by type</h2>
              <p className="text-white/70 mt-2">Most common fault categories in your network.</p>
            </div>
            <div className="text-sm text-white/60">{analytics.typeSummaries.length} types</div>
          </div>

          {loading ? (
            <p className="text-white/70">Loading type analytics...</p>
          ) : faultTypeBars.length === 0 ? (
            <p className="text-white/70">No fault type data available.</p>
          ) : (
            <div className="space-y-4">
              {faultTypeBars.map((item) => {
                const width = Math.max((item.count / (faultTypeBars[0]?.count || 1)) * 100, 12);
                const isExpanded = selectedType === item.type;

                return (
                  <div key={item.type} className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                    <button
                      type="button"
                      onClick={() => setSelectedType(isExpanded ? null : item.type)}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between text-sm text-white/80">
                        <span>{item.type}</span>
                        <span>{item.count}</span>
                      </div>
                      <div className="mt-2 h-4 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full bg-blue-500" style={{ width: `${width}%` }} />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="mt-3 rounded-2xl border border-white/10 bg-slate-900/70 p-3">
                        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-white/40">Locations</p>
                        <ul className="space-y-2">
                          {item.locations.map((locationItem) => (
                            <li key={`${item.type}-${locationItem.location}`} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-sm text-white/80">
                              <span>{locationItem.location}</span>
                              <span className="text-white/60">{locationItem.count} fault{locationItem.count > 1 ? "s" : ""}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl bg-white/10 p-6 border border-white/10 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-semibold">Fault location map</h2>
              <p className="text-white/70 mt-2">Locations within 1km are marked by risk color: red high, orange medium, green low.</p>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex items-center gap-2 text-white/60"><span className="h-3 w-3 rounded-full bg-rose-500" /> High risk</div>
              <div className="flex items-center gap-2 text-white/60"><span className="h-3 w-3 rounded-full bg-amber-500" /> Medium risk</div>
              <div className="flex items-center gap-2 text-white/60"><span className="h-3 w-3 rounded-full bg-emerald-500" /> Low risk</div>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-white/10 shadow-sm">
            {loading ? (
              <div className="flex h-96 items-center justify-center bg-slate-950/60 text-white/70">Loading map...</div>
            ) : analytics.coordinateCount === 0 ? (
              <div className="flex h-96 items-center justify-center bg-slate-950/60 text-white/70">No valid GPS coordinates available for fault records.</div>
            ) : (
              <MapContainer center={[mapCenterCoords.lat, mapCenterCoords.lng]} zoom={11} scrollWheelZoom={false} className="h-96 w-full">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {locationMarkers.map((marker) => {
                  const color = marker.risk === "high" ? "#ef4444" : marker.risk === "medium" ? "#f59e0b" : "#22c55e";
                  const radius = marker.risk === "high" ? 14 : marker.risk === "medium" ? 12 : 10;
                  return (
                    <CircleMarker
                      key={marker.id}
                      center={[marker.coords.lat, marker.coords.lng]}
                      pathOptions={{ color, fillColor: color, fillOpacity: 0.65 }}
                      radius={radius}
                    >
                      <Popup>
                        <div className="max-w-xs text-slate-900">
                          <p className="font-semibold">{marker.location}</p>
                          <p className="text-sm">Type: {marker.type}</p>
                          <p className="text-sm">Status: {marker.status}</p>
                          <p className="text-sm">Risk: {marker.risk}</p>
                          <p className="text-sm">Nearby faults: {marker.nearbyCount}</p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  );
                })}
              </MapContainer>
            )}
          </div>
        </section>

        <aside className="rounded-3xl bg-white/10 p-6 border border-white/10 shadow-sm">
          <div className="mb-4">
            <h2 className="text-2xl font-semibold">Recommended Cable Rehabilitation Areas</h2>
            <p className="mt-2 text-sm text-white/70">
              These are the highest-risk locations where repeated fault clustering suggests cable rehabilitation should be prioritized.
            </p>
          </div>

          {loading ? (
            <p className="text-white/70">Loading rehabilitation recommendations...</p>
          ) : recommendedAreas.length === 0 ? (
            <p className="text-white/70">No high-risk rehabilitation areas detected yet.</p>
          ) : (
            <div className="space-y-4">
              {recommendedAreas.map((area) => (
                <div key={area.area} className="rounded-3xl bg-slate-950/50 p-4 border border-white/10">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold">{area.area}</p>
                      <p className="mt-1 text-sm text-white/60">
                        {area.markerCount} high-risk fault cluster{area.markerCount > 1 ? "s" : ""} · {area.nearbyFaults} nearby faults
                      </p>
                    </div>
                    <span className="rounded-full bg-rose-500 px-3 py-1 text-xs font-semibold text-white">High priority</span>
                  </div>
                  <p className="mt-3 text-sm text-white/70">
                    These points are highlighted in red on the fault location map above for rapid review.
                  </p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
