"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import GeoJsonMap from "@/services/GeoJsonMap";
import { post } from "@/lib/apiClient";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { useRouter, useSearchParams } from "next/navigation";
import SocketComponent from "@/socket/SocketComponent";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import { PiEyeFill } from "react-icons/pi";

import Button from "@/components/ui/Button";
import ModalWrapper from "@/widgets/ModalWrapper";
import StudentMap from "@/services/StudentMap";

/**
 * Ultra-clean, super-optimized BusRouteVisualization
 *
 * Key ideas:
 * - getTransport accepts optional trip_id payload as required by backend.
 * - Map props memoized; map is wrapped in React.memo (assumed GeoJsonMap already memoized or we memoize props).
 * - SelectedTrip only "updates" in a minimal way so map props change only when geojson_url or last coords change.
 * - tripStudents maintained separately and merged on live updates.
 * - Filtering & sorting memoized.
 */

const MemoGeoJsonMap = React.memo(GeoJsonMap);

function formatDateForPayload(year, month, day) {
  // backend expects DD-MM-YYYY (you used en-GB earlier); we will ensure two-digit day/month
  const d = String(day).padStart(2, "0");
  const m = String(month + 1).padStart(2, "0");
  return `${d}-${m}-${year}`;
}

export default function BusRouteVisualization() {
  const searchParams = useSearchParams();
  const busParam = searchParams.get("bus");
  const router = useRouter();
  const dispatch = useDispatch();
  console.log(
    "dsfddsddddddddddddddddddd",
    JSON.parse(decodeURIComponent(busParam))
  );
  // parse driver info once
  const [driver, setDriver] = useState(() => {
    if (!busParam) return null;
    try {
      return JSON.parse(decodeURIComponent(busParam));
    } catch (err) {
      console.error("Failed to parse bus param", err);
      return null;
    }
  });

  const deviceId = driver?.bus?.transport_id || driver?.transport_id || null;

  // Date state
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState(today.getDate());
  const [viewStudent, setViewStudent] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState([]);

  // transport list (all trips returned by API for date)
  const [transport, setTransport] = useState([]);

  /**
   * selectedTrip holds the current trip object (from API).
   * tripStudents holds the list of onboarded students that can be updated live
   * without resetting on fetches unless server returns authoritative student list.
   */
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [tripStudents, setTripStudents] = useState([]);

  // UI
  const [activeTab, setActiveTab] = useState("time");
  const [searchQuery, setSearchQuery] = useState("");

  // keep a ref to selectedTrip id to make decisions without causing re-renders
  const selectedTripIdRef = useRef(null);

  // Keep stable map props via memoization.
  // Map should re-render only when geojson_url OR last position changes.
  const mapProps = useMemo(() => {
    const geojson = selectedTrip?.geojson_url || null;
    const lastPos =
      selectedTrip?.last_lat != null && selectedTrip?.last_lon != null
        ? [selectedTrip.last_lat, selectedTrip.last_lon]
        : null;
    return { geojsonUrl: geojson, lastPosition: lastPos };
  }, [
    selectedTrip?.geojson_url,
    selectedTrip?.last_lat,
    selectedTrip?.last_lon,
  ]);

  // Helper: call API to get trips for date, optional trip_id
  const getTransport = useCallback(
    async (trip_id = null) => {
      if (!deviceId) return;
      dispatch(setIsLoader(true));
      try {
        const payload = {
          deviceId: deviceId,
          date: formatDateForPayload(currentYear, currentMonth, selectedDate),
        };
        if (trip_id != null) payload.trip_id = trip_id;

        const response = await post(
          "/api/transport/read-trips-by-date",
          payload
        );
        dispatch(setIsLoader(false));

        if (!response || !response.status || !Array.isArray(response.trips)) {
          // No trips or error - clear appropriate state
          setTransport([]);
          setSelectedTrip(null);
          setTripStudents([]);
          selectedTripIdRef.current = null;
          return;
        }

        const trips = response.trips;
        setTransport([...trips].reverse());

        // Determine the trip to select: matched by trip_id OR last trip
        const matchedTrip =
          (trip_id && trips.find((t) => t.trip_id === trip_id)) || null;
        const finalTrip = matchedTrip || trips[trips.length - 1] || null;

        // If there's no trip - clear
        if (!finalTrip) {
          setSelectedTrip(null);
          setTripStudents([]);
          selectedTripIdRef.current = null;
          return;
        }

        // Decide how to update selectedTrip & tripStudents to avoid unnecessary map re-renders
        // We treat map properties (geojson_url, last_lat, last_lon) as decisive for map updates.
        const prev = selectedTrip;
        const prevId = selectedTripIdRef.current;

        // If the finalTrip is same trip_id as current selected:
        if (prevId === finalTrip.trip_id && prev) {
          // Merge only changed fields. Avoid replacing geojson/lastPos unless they actually changed.
          const mapChanged =
            prev.geojson_url !== finalTrip.geojson_url ||
            prev.last_lat !== finalTrip.last_lat ||
            prev.last_lon !== finalTrip.last_lon;

          // For non-map data we can merge (like summary, driver_name, status)
          const mergedTrip = {
            ...prev,
            ...finalTrip,
            // keep prev.geojson_url/last coords unless they changed to avoid map flicker
            geojson_url: mapChanged ? finalTrip.geojson_url : prev.geojson_url,
            last_lat: mapChanged ? finalTrip.last_lat : prev.last_lat,
            last_lon: mapChanged ? finalTrip.last_lon : prev.last_lon,
          };

          setSelectedTrip(mergedTrip);

          // Server provided students: replace authoritative list only if different length or trip change
          if (
            Array.isArray(finalTrip.students) &&
            finalTrip.students.length > 0
          ) {
            // replace tripStudents with server authoritative list
            setTripStudents(finalTrip.students);
          }
          // else keep the local tripStudents (so live updates remain)
        } else {
          // New trip selection (different trip_id or no prev)
          setSelectedTrip(finalTrip);
          // set students from finalTrip if present, else empty
          setTripStudents(finalTrip.students || []);
          selectedTripIdRef.current = finalTrip.trip_id;
        }
      } catch (err) {
        dispatch(setIsLoader(false));
        console.error("Error fetching transport:", err);
      }
    },
    [currentMonth, currentYear, selectedDate, deviceId, dispatch, selectedTrip]
  );

  // When date or deviceId changes: fetch trips and pick last one (without trip_id)
  useEffect(() => {
    if (!deviceId) return;
    getTransport(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deviceId, currentMonth, currentYear, selectedDate]);

  // handle clicking a trip in the sidebar:
  const handleTripClick = useCallback(
    (trip) => {
      // call API with trip_id as per your backend requirement. API will return trips[] and the matched trip.
      // we avoid directly setting selectedTrip first to avoid override by response.
      getTransport(trip.trip_id);
    },
    [getTransport]
  );

  // Live onboard update handler (from SocketComponent)
  // Merge students, avoid duplicates based on admission_no
  const handleOnboardUpdate = useCallback((data) => {
    if (!data) return;
    const incoming = Array.isArray(data.students) ? data.students : [];
    if (incoming.length === 0) return;

    setTripStudents((prev = []) => {
      // create map by admission_no for fast lookup
      const existingMap = new Map(prev.map((s) => [String(s.admission_no), s]));
      let changed = false;
      incoming.forEach((ns) => {
        const key = String(ns.admission_no);
        if (!existingMap.has(key)) {
          existingMap.set(key, ns);
          changed = true;
        } else {
          // optionally update if onboarded_time changed or other fields changed
          const curr = existingMap.get(key);
          if (ns.onboarded_time && ns.onboarded_time !== curr.onboarded_time) {
            existingMap.set(key, { ...curr, ...ns });
            changed = true;
          }
        }
      });
      if (!changed) return prev;
      // return array preserving original order but new ones appended at end
      return [...existingMap.values()];
    });
  }, []);

  // Memoized filtered & sorted students
  const filteredStudents = useMemo(() => {
    const q = (searchQuery || "").trim().toLowerCase();
    const arr = (tripStudents || []).filter((student) => {
      if (!q) return true;
      const name = (student.name || "").toLowerCase();
      const admissionNo = String(student.admission_no || "").toLowerCase();
      return name.includes(q) || admissionNo.includes(q);
    });

    arr.sort((a, b) => {
      if (activeTab === "class") {
        const [rawClassA, secA = ""] = (a.class_section || "").split(" ");
        const [rawClassB, secB = ""] = (b.class_section || "").split(" ");

        const getClassOrder = (cls) => {
          const normalized = (cls || "").toUpperCase();
          if (normalized === "LKG") return 0;
          if (normalized === "UKG") return 0.5;
          const parsed = parseInt(normalized, 10);
          return isNaN(parsed) ? 999 : parsed;
        };

        const ca = getClassOrder(rawClassA);
        const cb = getClassOrder(rawClassB);
        if (ca !== cb) return ca - cb;
        return (secA || "").localeCompare(secB || "");
      }

      // default: by onboarded_time ascending
      const ta = a.onboarded_time ? new Date(a.onboarded_time).getTime() : 0;
      const tb = b.onboarded_time ? new Date(b.onboarded_time).getTime() : 0;
      return ta - tb;
    });

    return arr;
  }, [tripStudents, searchQuery, activeTab]);

  // Calendar helpers (simple static calendar like original)
  const calendarDays = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const days = [];

    // empty slots before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // actual days
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }

    // fill remaining cells to complete weeks
    while (days.length % 7 !== 0) {
      days.push(null);
    }

    return days;
  }, [currentMonth, currentYear]);

  const monthNames = useMemo(
    () => [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    []
  );

  // prev/next month nav
  const handlePrev = useCallback(() => {
    setCurrentMonth((m) => {
      if (m === 0) {
        setCurrentYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  }, []);

  const handleNext = useCallback(() => {
    setCurrentMonth((m) => {
      if (m === 11) {
        setCurrentYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  }, []);

  // When selectedTrip changes, ensure the selectedTripIdRef is set (for consistency)
  useEffect(() => {
    selectedTripIdRef.current = selectedTrip?.trip_id || null;
  }, [selectedTrip]);

  // pick a stable avatar image url (prevent re-creation)
  const avatarUrl =
    "https://static.vecteezy.com/system/resources/previews/027/312/350/non_2x/portrait-of-a-female-graduate-student-isolated-essential-workers-avatar-icons-characters-for-social-media-and-networking-user-profile-website-and-app-3d-render-illustration-png.png";

  return (
    <div className="flex bg-gray-50 min-h-screen flex-wrap gap-4">
      {/* Socket component: only depends on deviceId and selectedTrip id */}
      <SocketComponent
        busId={deviceId}
        tripId={selectedTrip?.trip_id}
        onOnboardUpdate={handleOnboardUpdate}
      />

      {/* Main content */}
      <div className="flex-1">
        <div className=" grow">
          <div className="flex items-center justify-between p-4 shadow-sm rounded-t-lg bg-white border border-gray-200">
            <div>
              <h1 className="text-xl font-semibold">Route Visualization</h1>
              <div className="mt-1 text-sm text-gray-500 flex items-center gap-2">
                <span>{driver?.bus?.display_name || "—"}</span>
                <span className="text-gray-400">|</span>
                <span>
                  {String(selectedDate).padStart(2, "0")}-{" "}
                  {String(currentMonth + 1).padStart(2, "0")}-{currentYear}
                </span>
              </div>
            </div>
            <button
              onClick={() => router.back()}
              className="bg-primary hover:bg-primary-to text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            >
              Back to Bus Info
            </button>
          </div>

          <div className="bg-white rounded-lg rounded-t-none shadow-sm border border-gray-200 p-6">
            {selectedTrip ? (
              <MemoGeoJsonMap
                // pass only the memoized props so GeoJsonMap won't get new refs unnecessarily
                geoJsonUrl={mapProps.geojsonUrl}
                lastPosition={mapProps.lastPosition}
              />
            ) : (
              <p className="text-gray-500">Select a session to view route</p>
            )}
          </div>
        </div>

        {/* Students / Trip details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
          {selectedTrip ? (
            <>
              {filteredStudents && filteredStudents.length > 0 ? (
                <div>
                  <div className="flex flex-wrap justify-between">
                    <h2 className="md:text-lg font-semibold mb-3">
                      Onboarded Students - {filteredStudents.length}
                    </h2>

                    {selectedTrip?.driver_name && (
                      <h2 className="md:text-lg font-semibold mb-3">
                        Driver name : {selectedTrip?.driver_name}
                      </h2>
                    )}

                    <div className="flex mb-4">
                      <div className="relative flex border-2 border-primary rounded-2xl overflow-hidden bg-white">
                        <div
                          className={`absolute top-0 left-0 h-full w-1/2 bg-primary rounded-2xl transition-transform duration-300 ease-in-out`}
                          style={{
                            transform:
                              activeTab === "time"
                                ? "translateX(0%)"
                                : "translateX(100%)",
                          }}
                        />

                        <button
                          onClick={() => setActiveTab("time")}
                          className={`relative w-20 py-1 text-sm z-10 transition-colors duration-300 ${
                            activeTab === "time"
                              ? "text-white"
                              : "text-gray-700"
                          }`}
                        >
                          Time
                        </button>
                        <button
                          onClick={() => setActiveTab("class")}
                          className={`relative w-20 py-1 text-sm z-10 transition-colors duration-300 ${
                            activeTab === "class"
                              ? "text-white"
                              : "text-gray-700"
                          }`}
                        >
                          Class
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-4 w-full md:w-60">
                      <FormField id={"search"} className={""} label="Search">
                        <TextInput
                          id="search"
                          value={searchQuery}
                          placeholder="e.g. name or admission no"
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                          }}
                          className="!bg-[#e9e9ed] !border-gray-300 "
                        />
                      </FormField>
                    </div>
                  </div>

                  <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-2">
                    {filteredStudents.map((student, idx) => {
                      console.log("filtered student", student);
                      const start = student.scan_time
                        ? new Date(student.scan_time).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })
                        : "-";

                      return (
                        <div
                          onClick={() => {
                            setSelectedStudent(student);
                            setViewStudent(true);
                          }}
                          key={student.admission_no || idx}
                          className="p-4 bg-white rounded-xl shadow-md border border-gray-200 hover:shadow-lg transition-shadow duration-300 flex items-center justify-between gap-6"
                        >
                          <img
                            className="h-12 w-12 rounded-full object-cover border-2 border-blue-400"
                            src={student?.student_photo_url || avatarUrl}
                            alt="avatar"
                          />

                          <div className="flex flex-col flex-1 justify-center max-w-22">
                            <span className="text-sm font-semibold text-gray-900 leading-tight break-words">
                              {student.name}
                            </span>
                            <span className="text-xs text-gray-500 mt-1">
                              {student.class_section}
                            </span>
                          </div>

                          <div className="flex flex-col items-end justify-center space-y-1">
                            <span className="px-4 py-1 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full shadow-sm">
                              {start}
                            </span>
                            <span className="text-xs font-medium text-gray-600 text-center px-2 py-1">
                              Adm: {student.admission_no}
                            </span>
                          </div>
                          {/* <button
                            // onClick={onInfo}
                            className="flex items-center gap-1 text-xs px-2 py-1 bg-blue-100 rounded hover:bg-blue-200 text-blue-700"
                          >
                            <PiEyeFill size={15} />
                            View
                          </button> */}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 mt-6">
                  No students onboarded for this trip.
                </p>
              )}
            </>
          ) : (
            <p className="text-gray-500">Select a session to view students</p>
          )}
        </div>

        {/* Trip summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
          {selectedTrip ? (
            <>
              {selectedTrip.summary ? (
                <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100 my-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">
                      Trip Summary
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-gray-100 rounded-lg p-3">
                      <p className="text-gray-500 text-xs">Distance</p>
                      <p className="text-gray-800 font-semibold">
                        {selectedTrip.summary?.distance}
                      </p>
                    </div>
                    <div className="bg-gray-100 rounded-lg p-3">
                      <p className="text-gray-500 text-xs">Avg Speed</p>
                      <p className="text-gray-800 font-semibold">
                        {selectedTrip.summary?.avgSpeed}
                      </p>
                    </div>
                    <div className="bg-gray-100 rounded-lg p-3">
                      <p className="text-gray-500 text-xs">Max Speed</p>
                      <p className="text-gray-800 font-semibold">
                        {selectedTrip.summary?.maxSpeed}
                      </p>
                    </div>
                    <div className="bg-gray-100 rounded-lg p-3">
                      <p className="text-gray-500 text-xs">Duration</p>
                      <p className="text-gray-800 font-semibold">
                        {selectedTrip.summary?.duration}
                      </p>
                    </div>
                    <div className="bg-gray-100 rounded-lg p-3">
                      <p className="text-gray-500 text-xs">Students</p>
                      <p className="text-gray-800 font-semibold">
                        {selectedTrip.summary?.students}
                      </p>
                    </div>
                    <div className="bg-gray-100 rounded-lg p-3">
                      <p className="text-gray-500 text-xs">Status</p>
                      <p className="text-gray-800 font-semibold">
                        {selectedTrip.summary?.status}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 mt-6 text-center">
                  No summary for this trip.
                </p>
              )}
            </>
          ) : (
            <p className="text-gray-500">Select a session to view summary</p>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-full md:w-80 bg-white rounded-lg border border-gray-200 shadow-sm p-6 order-first md:order-none ">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              {monthNames[currentMonth]} {currentYear}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.flat().map((day, index) => {
              if (!day) return <div key={index} />;
              return (
                <div
                  key={index}
                  onClick={() => setSelectedDate(day)}
                  className={`h-8 flex items-center justify-center text-sm rounded cursor-pointer ${
                    day === selectedDate
                      ? "bg-blue-600 text-white"
                      : "hover:bg-gray-100"
                  }`}
                >
                  {day}
                </div>
              );
            })}
          </div>
        </div>

        <div className="">
          <h2 className="text-lg font-semibold mb-2">Travel Sessions</h2>
          <div className="overflow-y-auto animated-scrollbar flex md:h-[65rem] md:pr-2 gap-4 md:block">
            {transport.length === 0 ? (
              <div className="text-center text-gray-500 text-sm py-6">
                🚍 No trips found for this date
              </div>
            ) : (
              transport.map((trip, i) => {
                const start = trip.start_time
                  ? new Date(trip.start_time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "-";
                const end = trip.end_time
                  ? new Date(trip.end_time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "-";

                const selected = selectedTrip?.trip_id === trip.trip_id;

                return (
                  <div
                    key={trip.trip_id || i}
                    onClick={() => handleTripClick(trip)}
                    className={`p-4 rounded-xl mb-3 min-w-50 cursor-pointer transition-all shadow-sm ${
                      selected
                        ? "bg-blue-400 text-white shadow-md"
                        : "bg-white border hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="font-medium">
                        Trip #{transport.length - i}
                      </h3>
                      <Play
                        className={`w-4 h-4 ${
                          selected ? "text-white" : "text-blue-600"
                        }`}
                      />
                    </div>
                    <p className="text-sm mt-1">
                      {start} - {end}
                    </p>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold mt-1">
                        Points: {trip.total_points}
                      </p>
                      <p
                        className={`text-xs font-semibold mt-1 ${
                          trip?.status === "closed"
                            ? "bg-red-200 text-red-600"
                            : "bg-green-200 text-green-600"
                        } rounded-md px-2 py-0.5`}
                      >
                        {trip?.status === "ongoing" ? "Live" : "Ended"}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {viewStudent && (
        <ModalWrapper
          isOpen={viewStudent}
          onClose={() => setViewStudent(false)}
          title="View Student Location"
          width="w-[calc(100vw-2rem)] sm:w-7/8 md:w-2/3 lg:w-1/2"
        >
          {/* Location Info */}
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-600 mb-2">
              Last Scanned Location
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-100 rounded-lg p-3 shadow-sm">
                <p className="text-xs text-gray-500">Latitude</p>
                <p className="text-sm font-semibold text-gray-800">
                  {selectedStudent?.scan_lat ?? "N/A"}
                </p>
              </div>

              <div className="bg-gray-100 rounded-lg p-3 shadow-sm">
                <p className="text-xs text-gray-500">Longitude</p>
                <p className="text-sm font-semibold text-gray-800">
                  {selectedStudent?.scan_lon ?? "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Map Section */}
          <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
            <StudentMap
              lastPosition={[
                selectedStudent?.scan_lat,
                selectedStudent?.scan_lon,
              ]}
            />
          </div>
        </ModalWrapper>
      )}
    </div>
  );
}
