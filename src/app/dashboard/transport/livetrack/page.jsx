"use client";
import React, { useCallback, useState } from "react";
import SocketComponent from "@/socket/SocketComponent";
import OpenStreetMap from "@/components/OpenStreetMap";
import { BiSolidBusSchool } from "react-icons/bi";
import { PiKeyboardFill } from "react-icons/pi";
import { MapPin, Plus, Eye, Share2, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

const page = () => {
  const router = useRouter();
  const [latestGps, setLatestGps] = useState(null);
  const [busStatusMap, setBusStatusMap] = useState({});
  const [busList, setBusList] = useState([]);
  const schoolInfo = useSelector((state) => state.common.schoolInfo);
  const [onlineBus, setOnlineBus] = useState([
    // { busId: "1", status: "online" },
    // { busId: "2", status: "online" },
    // { busId: "3", status: "online" },
  ]);

  const handleGpsUpdate = useCallback((gpsData) => {
    // console.log("Live GPS data:", gpsData);
    // console.log("gps");
    setBusList((prev) => [...prev, gpsData]);
    setLatestGps({ ...gpsData });
  }, []);

  const handleSnapshotUpdate = useCallback((snapshotData) => {
    console.log(
      "Live Snapshot data:",
      snapshotData,
      new Date().toTimeString().split(" ")[0] +
        "." +
        String(new Date().getMilliseconds()).padStart(3, "0")
    );

    // Convert array to map for quick lookup
    const statusMap = {};
    snapshotData.forEach((bus) => {
      if (bus?.bus?.transport_id) {
        statusMap[bus.bus.transport_id] = bus.status; // ✅ store status by transport_id
      }
    });

    setBusStatusMap(statusMap);
    setOnlineBus(snapshotData);
  }, []);

  const onlineCount = onlineBus.filter((t) => t.status === "online").length;

  const handleNavigate = (bus) => {
    if (!bus?.deviceId) return;
    const busData = encodeURIComponent(JSON.stringify(bus));
    router.push(
      `/dashboard/transport/bus-info?backroute=livetrack&bus=${busData}`
    );
  };
  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <SocketComponent
          onGpsUpdate={handleGpsUpdate}
          onSnapshotUpdate={handleSnapshotUpdate}
        />
        {/* Live Bus Locations */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Live Bus Locations
              </h2>
              <div className="flex items-center gap-3"></div>
            </div>

            <OpenStreetMap data={onlineBus} gpsData={latestGps} />
          </div>
        </div>

        {/* Bus Status */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 ">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Bus Status</h2>
          </div>

          <div className="space-y-4">
            {/* On Time */}
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
              <div>
                <div className="font-semibold text-green-800">On Time</div>
                <div className="text-sm text-green-600">10 buses</div>
              </div>
              <div className="text-2xl font-bold text-green-600">83%</div>
            </div>

            {/* Delayed */}
            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
              <div>
                <div className="font-semibold text-yellow-800">Delayed</div>
                <div className="text-sm text-yellow-600">2 buses</div>
              </div>
              <div className="text-2xl font-bold text-yellow-600">17%</div>
            </div>

            {/* Maintenance */}
            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
              <div>
                <div className="font-semibold text-red-800">Maintenance</div>
                <div className="text-sm text-red-600">1 bus</div>
              </div>
              <div className="text-2xl font-bold text-red-600">7%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="my-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Online Bus Tracking{" "}
          </h2>
          {/* <span className="text-sm text-gray-600">Showing all 15 buses</span> */}
        </div>
        {Array.isArray(onlineBus) &&
          onlineBus
            .filter((bus) => bus?.status === "online" && bus?.bus)
            .map((bus, index) => (
              <div
                className={"bg-green-50 border-green-200 rounded-lg p-4 mb-4"}
                onClick={() => handleNavigate(bus)}
                key={bus.deviceId}>
                {/* {console.log(bus?.lastPayloads?.info?.bus_name)} */}
                <div className="flex items-center justify-between gap-8 flex-col md:flex-row">
                  <div className="flex items-center gap-4">
                    <div
                      className={
                        "w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center"
                      }>
                      <BiSolidBusSchool className="w-6 h-6 text-white" />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1 flex gap-4">
                        <span>{bus?.bus?.display_name}</span>
                        <span>{bus?.bus?.vehicle_number}</span>
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        {/* <span>Bus name: {bus?.lastPayloads?.info?.bus_name}</span> */}
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <span
                          className={
                            "px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded"
                          }>
                          {"ONLINE"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                        <PiKeyboardFill className="w-5 h-5" />
                        {bus.deviceId}
                      </div>
                      {/* <div className="flex items-center gap-1 text-sm font-medium text-green-600">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      ETA: 5 min
                    </div> */}
                    </div>

                    <div className="flex gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg">
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

        {Array.isArray(onlineBus) &&
          onlineBus.filter((bus) => bus?.status === "online").length === 0 && (
            <div colSpan={9} className="text-center py-6 text-gray-500">
              No online buses found.
            </div>
          )}
      </div>
    </div>
  );
};

export default page;
