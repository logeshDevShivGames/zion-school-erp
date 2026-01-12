"use client";
import BusMap from "@/components/BusMap";
import SocketComponent from "@/socket/SocketComponent";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaSimCard } from "react-icons/fa";
import { BsFillDeviceHddFill } from "react-icons/bs";
import Spinner from "@/components/Spinner/Spinner";
import { post } from "@/lib/apiClient";
import Button from "@/components/ui/Button";

const Page = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [driver, setDriver] = useState([]);
  const [busId, setBusId] = useState("");
  const [students, setStudents] = useState("");
  const [busPosition, setBusPosition] = useState(null);
  const [status, setStatus] = useState("Checking");
  const backRoute = searchParams.get("backroute");

  const [lastBusPosition, setLastBusPosition] = useState(null);

  useEffect(() => {
    if (busPosition) {
      console.log("position", busPosition, "last bus", lastBusPosition, status);
      setLastBusPosition(busPosition);
    }
  }, [busPosition]);

  useEffect(() => {
    const busParam = searchParams.get("bus");
    if (!busParam) return;

    try {
      const bus = JSON.parse(busParam);

      console.log("hi", bus);
      setDriver(bus || "");

      setBusId(bus?.deviceId ?? bus?.reader_name ?? "");
      if (bus?.reader_name || bus?.deviceId) {
        post("/api/transport/read-rfid-transport-data", {
          id: bus?.deviceId ?? bus?.reader_name ?? "",
        })
          .then((res) => {
            if (res?.status === "success") {
              console.log("RFID Reader Data:", res.result);
              setDriver((prev) => ({ ...prev, rfidData: res.result[0] }));
            } else {
              console.warn("RFID API did not return success:", res.data);
            }
          })
          .catch((err) => {
            console.error("RFID API error:", err);
          });
      }
      setStudents(bus.studentsCount);
    } catch (err) {
      console.error("Failed to parse bus data", err);
    }
  }, [searchParams]);

  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!busId) return;

    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (busPosition?.offlinestatus) {
      setStatus("NoData");
      return;
    }

    if (busPosition) {
      setStatus("Online");

      timeoutRef.current = setTimeout(() => {
        setStatus("NoData");
        setBusPosition({
          offlinestatus: true,
        });
      }, 10000);
    } else {
      setStatus("Checking");

      timeoutRef.current = setTimeout(() => {
        setStatus("NoData");
        setBusPosition({
          offlinestatus: true,
        });
      }, 10000);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [busPosition, busId]);

  useEffect(() => {
    console.log("asdfasdf status", status);
  }, [status]);

  const formatUptime = (seconds) => {
    if (!seconds) return "N/A";

    if (seconds < 60) return `${seconds} sec`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min`;
    if (seconds < 86400)
      return `${Math.floor(seconds / 3600)} hr ${Math.floor(
        (seconds % 3600) / 60
      )} min`;

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    return `${days}d ${hours}h`;
  };

  const formatDateRange = (from, to) => {
    const formatDate = (d) => {
      const date = new Date(d);
      if (isNaN(date)) return "";
      return date.toLocaleDateString("en-GB"); // DD-MM-YYYY
    };

    // If 'from' doesn't exist → invalid
    if (!from) return "N/A";

    const formattedFrom = formatDate(from);

    // If 'to' exists → show range
    if (to) {
      const formattedTo = formatDate(to);
      return `${formattedFrom} - ${formattedTo}`;
    }

    // If ONLY 'from' exists → return 'from'
    return formattedFrom;
  };

  useEffect(() => {
    console.log("fasdf");
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
      <div className="lg:col-span-2 ">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-full">
          <div className="flex flex-wrap items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Live Bus Locations
            </h2>

            <div className="flex flex-wrap justify-end pt-2 gap-4">
              <Button
                onClick={() =>
                  router.push(
                    `/dashboard/transport/bus-info/travel-analytics?bus=${encodeURIComponent(
                      JSON.stringify(driver)
                    )}`
                  )
                }>
                Bus Travel Analytics
              </Button>
              <Button
                onClick={() =>
                  router.push(`/dashboard/transport/${backRoute || ""}`)
                }>
                back
              </Button>
            </div>
          </div>
          <SocketComponent
            busId={busId}
            onGpsUpdate={(gps) => setBusPosition(gps)}
          />
          <BusMap driver={driver} busId={busId} busPosition={busPosition} />
        </div>
      </div>

      <div className=" lg:col-span-1 space-y-5 ">
        <div className="h-full bg-white rounded-lg shadow-sm border border-gray-200 p-6 lg:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5.121 17.804A3 3 0 017 17h10a3 3 0 011.879.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-gray-800">
              Vehicle Information
            </h2>
          </div>

          <div className="space-y-3 text-gray-700">
            <p className="flex justify-between ">
              <span className="font-medium text-gray-600">Driver Name</span>
              <span className="text-green-700 font-semibold">
                {driver?.driver_name || driver?.rfidData?.driver_name}
              </span>
            </p>
            <p className="flex justify-between ">
              <span className="font-medium text-gray-600">Bus ID</span>
              <span className="font-semibold">
                {driver?.refference_number ||
                  driver?.rfidData?.refference_number}
              </span>
            </p>
            <p className="flex justify-between ">
              <span className="font-medium text-gray-600">Vehicle number</span>
              <span className="font-semibold">
                {driver?.vehicle_number || driver?.rfidData?.vehicle_number}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="font-medium text-gray-600">Route</span>
              <span className="text-blue-600 font-semibold">
                {driver?.route || driver?.rfidData?.route}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="font-medium text-gray-600">Permit</span>
              <span className=" font-semibold">
                {formatDateRange(
                  driver?.permit_from || driver?.rfidData?.permit_from,
                  driver?.permit_to || driver?.rfidData?.permit_to
                )}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="font-medium text-gray-600">Pollution</span>
              <span className=" font-semibold">
                {formatDateRange(
                  driver?.pollution_from || driver?.rfidData?.pollution_from,
                  driver?.pollution_to || driver?.rfidData?.pollution_to
                )}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="font-medium text-gray-600">Fitness</span>
              <span className=" font-semibold">
                {formatDateRange(
                  driver?.fitness_from || driver?.rfidData?.fitness_from,
                  driver?.fitness_to || driver?.rfidData?.fitness_to
                )}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="font-medium text-gray-600">Insurance</span>
              <span className=" font-semibold">
                {formatDateRange(
                  driver?.insurance_from || driver?.rfidData?.insurance_from,
                  driver?.insurance_to || driver?.rfidData?.insurance_to
                )}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="font-medium text-gray-600">Tax</span>
              <span className=" font-semibold">
                {formatDateRange(
                  driver?.tax_from || driver?.rfidData?.tax_from,
                  driver?.tax_to || driver?.rfidData?.tax_to
                )}
              </span>
            </p>
            <p className="flex justify-between">
              <span className="font-medium text-gray-600">RC</span>
              <span className=" font-semibold">
                {formatDateRange(driver?.rc_date || driver?.rfidData?.rc_date)}
              </span>
            </p>

            <div className="flex items-center gap-3 mt-8 mb-6">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                <BsFillDeviceHddFill className="text-green-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-800">
                Device Information
              </h2>
            </div>
            {status === "Online" && (
              <>
                <p className="flex justify-between mb-3">
                  <span className="font-medium text-gray-600">Status</span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                    Online
                  </span>
                </p>

                <div className="space-y-3 text-gray-700">
                  <div className="flex justify-between ">
                    <span className="font-medium text-gray-600">
                      Received signal
                    </span>
                    <span className="flex items-center gap-1">
                      {(() => {
                        const rs = lastBusPosition?.signal ?? 0; // 🔑 use cached data
                        let bars = 0;
                        let color = "text-red-600";

                        if (rs >= 25) {
                          bars = 4;
                          color = "text-green-600";
                        } else if (rs >= 15) {
                          bars = 3;
                          color = "text-yellow-500";
                        } else if (rs >= 5) {
                          bars = 2;
                          color = "text-orange-500";
                        } else {
                          bars = 1;
                          color = "text-red-600";
                        }

                        return (
                          <span className={`flex gap-0.5 ${color} items-end`}>
                            {[1, 2, 3, 4].map((i) => (
                              <span
                                key={i}
                                className={`w-1.5 rounded-sm ${
                                  i <= bars ? "bg-current" : "bg-gray-300"
                                }`}
                                style={{ height: `${i * 5}px` }}
                              />
                            ))}
                            <span className="ml-1 text-xs text-gray-500">
                              {rs}
                            </span>
                          </span>
                        );
                      })()}
                    </span>
                  </div>

                  <p className="flex justify-between ">
                    <span className="font-medium text-gray-600">IMEI</span>
                    <span className="font-semibold">
                      {lastBusPosition?.device?.imei || "N/A"}
                    </span>
                  </p>

                  <p className="flex justify-between ">
                    <span className="font-medium text-gray-600">IMSC</span>
                    <span className="font-semibold">
                      {lastBusPosition?.device?.imsc || "N/A"}
                    </span>
                  </p>

                  <p className="flex justify-between ">
                    <span className="font-medium text-gray-600">CCID</span>
                    <span className="font-semibold">
                      {lastBusPosition?.device?.ccid || "N/A"}
                    </span>
                  </p>

                  <p className="flex justify-between ">
                    <span className="font-medium text-gray-600">Speed</span>
                    <span className="font-semibold">
                      {lastBusPosition?.gps?.spd?.toFixed(0) || 0} km/h
                    </span>
                  </p>

                  <p className="flex justify-between ">
                    <span className="font-medium text-gray-600">
                      Fw version
                    </span>
                    <span className="font-semibold">
                      {lastBusPosition?.device?.fw_version || "N/A"}
                    </span>
                  </p>

                  <p className="flex justify-between ">
                    <span className="font-medium text-gray-600">Operator</span>
                    <span className="font-semibold">
                      {lastBusPosition?.device?.operator || "N/A"}
                    </span>
                  </p>

                  <p className="flex justify-between ">
                    <span className="font-medium text-gray-600">
                      IP-address
                    </span>
                    <span className="font-semibold">
                      {lastBusPosition?.device?.ip || "N/A"}
                    </span>
                  </p>

                  <p className="flex justify-between">
                    <span className="font-medium text-gray-600">Up-time</span>
                    <span className="text-blue-600 font-semibold">
                      {lastBusPosition?.uptime?.human || "N/A"}
                    </span>
                  </p>

                  <p className="flex justify-between">
                    <span className="font-medium text-gray-600">Last seen</span>
                    <span className="text-blue-600 font-semibold">
                      {lastBusPosition?.uptime?.last_seen || "N/A"}
                    </span>
                  </p>
                </div>
              </>
            )}

            {status === "Checking" && <Spinner />}

            {status === "NoData" && (
              <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                No device data available
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
