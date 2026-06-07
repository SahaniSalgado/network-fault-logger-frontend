import { useEffect, useMemo, useState } from "react";

const API_BASE = "http://localhost:5000/api";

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

export default function Reports() {
  const [faults, setFaults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    let completedCount = 0;
    let pendingCount = 0;
    let coordinateCount = 0;

    faults.forEach((fault) => {
      const area = getAreaName(fault);
      const fixed = fault.status === "Completed" || fault.status === "Resolved";
      const coords = getCoordinates(fault);
      const hasCoords = hasCoordinates(coords);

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

      if (hasCoords) {
        coordinateCount += 1;
        if (areaMap[area].latitude === null) {
          areaMap[area].latitude = coords.lat;
          areaMap[area].longitude = coords.lng;
        }
      }

      if (fixed) {
        completedCount += 1;
      } else {
        pendingCount += 1;
      }
    });

    const areaSummaries = Object.values(areaMap).map((entry) => ({
      ...entry,
      fixedRate: entry.count ? entry.completed / entry.count : 0,
    }));

    areaSummaries.sort((a, b) => b.count - a.count);

    return {
      areas: areaSummaries,
      topArea: areaSummaries[0] || null,
      totalFaults: faults.length,
      totalCompleted: completedCount,
      totalPending: pendingCount,
      coordinateCount,
    };
  }, [faults]);

  const chartAreas = analytics.areas.slice(0, 6);
  const maxCount = chartAreas[0]?.count || 1;

  const mapArea = analytics.areas.find((area) => hasCoordinates({ lat: area.latitude, lng: area.longitude }));
  const mapEmbedUrl = mapArea
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${mapArea.longitude - 0.03}%2C${mapArea.latitude - 0.02}%2C${mapArea.longitude + 0.03}%2C${mapArea.latitude + 0.02}&layer=mapnik&marker=${mapArea.latitude}%2C${mapArea.longitude}`
    : null;
  const mapLink = mapArea
    ? `https://www.openstreetmap.org/?mlat=${mapArea.latitude}&mlon=${mapArea.longitude}#map=12/${mapArea.latitude}/${mapArea.longitude}`
    : null;

  const recommendCableFix = analytics.topArea
    ? analytics.topArea.count >= 6 || analytics.topArea.fixedRate >= 0.7
    : false;

  const recommendationText = analytics.topArea
    ? recommendCableFix
      ? `High repair activity in ${analytics.topArea.area}. Review cable replacement or preventive maintenance in this area.`
      : `Monitor ${analytics.topArea.area} closely; cable repair is not urgent yet but should be reviewed if fault volume rises.`
    : "No fault area data available to provide a recommendation.";

  return (
    <div className="w-full min-h-screen p-8 text-white">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Reports & Analytics</h1>
        <p className="text-white/70 mt-2 max-w-3xl">
          Visualize fault volume by area, inspect locations on a map, and identify the highest-fix areas so you can decide whether a cable fix should take place.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr] mb-6">
        <section className="bg-white/10 backdrop-blur-md rounded-3xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-semibold">Fault Count by Area</h2>
              <p className="text-white/70 mt-2">The graph shows fault volume by location so you can identify the most affected areas.</p>
            </div>
            <div className="text-sm text-white/60">
              {analytics.totalFaults} total faults · {analytics.totalCompleted} completed · {analytics.totalPending} pending
            </div>
          </div>

          {loading ? (
            <p className="text-white/70">Loading analytics...</p>
          ) : error ? (
            <p className="text-red-400">{error}</p>
          ) : chartAreas.length === 0 ? (
            <p className="text-white/70">No fault records available yet.</p>
          ) : (
            <div className="space-y-5">
              {chartAreas.map((area) => {
                const width = Math.max((area.count / maxCount) * 100, 12);
                return (
                  <div key={area.area} className="space-y-2">
                    <div className="flex justify-between text-sm text-white/80">
                      <span>{area.area}</span>
                      <span>{area.count}</span>
                    </div>
                    <div className="h-4 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" style={{ width: `${width}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-white/50">
                      <span>{Math.round(area.fixedRate * 100)}% fixed</span>
                      <span>{area.completed} repairs</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <div className="bg-white/10 rounded-3xl p-6">
            <h2 className="text-2xl font-semibold mb-4">Highest-Fix Area</h2>
            {analytics.topArea ? (
              <div className="space-y-4">
                <div className="rounded-3xl bg-slate-950/60 p-4 border border-white/10">
                  <p className="text-sm text-white/70">Area</p>
                  <p className="text-3xl font-bold mt-2">{analytics.topArea.area}</p>
                </div>
                <div className="grid gap-3">
                  <div className="rounded-3xl bg-slate-950/40 p-4">
                    <p className="text-xs uppercase text-white/50">Total Faults</p>
                    <p className="mt-2 text-xl font-semibold">{analytics.topArea.count}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-950/40 p-4">
                    <p className="text-xs uppercase text-white/50">Repairs Completed</p>
                    <p className="mt-2 text-xl font-semibold">{analytics.topArea.completed}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-950/40 p-4">
                    <p className="text-xs uppercase text-white/50">Fix Rate</p>
                    <p className="mt-2 text-xl font-semibold">{Math.round(analytics.topArea.fixedRate * 100)}%</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-white/70">No top area data available.</p>
            )}
          </div>

          <div className={`rounded-3xl p-6 border ${recommendCableFix ? "border-emerald-400/40 bg-emerald-500/10" : "border-orange-400/40 bg-orange-500/10"}`}>
            <h2 className="text-2xl font-semibold mb-4">Cable Fix Recommendation</h2>
            <p className="text-white/80">{recommendationText}</p>
          </div>
        </aside>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="bg-white/10 rounded-3xl p-6 min-h-[420px]">
          <h2 className="text-2xl font-semibold mb-4">Fault Locations Map</h2>
          <p className="text-white/70 mb-4">
            The map centers on the highest-impact fault area with valid coordinates.
          </p>

          {loading ? (
            <p className="text-white/70">Loading location data...</p>
          ) : error ? (
            <p className="text-red-400">{error}</p>
          ) : mapEmbedUrl ? (
            <div className="rounded-3xl overflow-hidden border border-white/10 shadow-sm">
              <iframe
                title="Fault locations map"
                src={mapEmbedUrl}
                className="w-full min-h-[360px]"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-white/20 p-8 text-center text-white/70">
              No valid GPS coordinates available for fault records.
              <div className="mt-4">
                <a href="https://www.openstreetmap.org" target="_blank" rel="noreferrer" className="text-cyan-300 underline">
                  Open OpenStreetMap
                </a>
              </div>
            </div>
          )}

          {mapLink ? (
            <div className="mt-4 text-sm text-white/70">
              <a href={mapLink} target="_blank" rel="noreferrer" className="text-cyan-300 underline">
                Open full map in OpenStreetMap
              </a>
            </div>
          ) : null}
        </section>

        <aside className="bg-white/10 rounded-3xl p-6">
          <h2 className="text-2xl font-semibold mb-4">Top Fault Areas</h2>
          {loading ? (
            <p className="text-white/70">Loading area list...</p>
          ) : analytics.areas.length === 0 ? (
            <p className="text-white/70">No fault area data available yet.</p>
          ) : (
            <div className="space-y-4">
              {analytics.areas.slice(0, 5).map((area) => (
                <div key={area.area} className="rounded-3xl bg-slate-950/40 p-4 border border-white/10">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{area.area}</p>
                      <p className="text-xs text-white/50">{area.count} faults</p>
                    </div>
                    <span className="text-xs uppercase tracking-[0.2em] text-white/50">
                      {Math.round(area.fixedRate * 100)}% fixed
                    </span>
                  </div>
                  {hasCoordinates({ lat: area.latitude, lng: area.longitude }) ? (
                    <p className="mt-3 text-xs text-white/60">
                      {area.latitude.toFixed(5)}, {area.longitude.toFixed(5)}
                    </p>
                  ) : (
                    <p className="mt-3 text-xs text-white/50">No GPS coordinates</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
