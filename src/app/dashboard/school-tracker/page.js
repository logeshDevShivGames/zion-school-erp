"use client";

import { get } from "@/lib/apiClient";
import { setIsLoader } from "@/redux/slice";
import React, { useEffect, useRef, useState } from "react";
import { BiSolidMessageEdit } from "react-icons/bi";
import { MdPreview } from "react-icons/md";
import { MdDeleteSweep } from "react-icons/md";
import { useDispatch } from "react-redux";
import { PiEyeFill } from "react-icons/pi";
import BusTrackerSocket from "@/socket/BusTrackerSocket";
import { useRouter } from "next/navigation";
import DeviceCard from "@/components/DeviceCard";

const Page = () => {
  const [devices, setDevices] = useState([
    {
      device_name: "Tracker 1",
      device_model: "Bus tracker 3",
      device_uid: "165451654",
      statusColor: "green",
      image: "/images/school.png",
      highlighted: true,
      status: "online",
    },
    {
      device_name: "Tracker 2",
      device_model: "Bus tracker 2",
      device_uid: "159465146",
      statusColor: "red",
      image: "/images/school.png",
      status: "offline",
    },
  ]);
  const dispatch = useDispatch();
  const socketRef = useRef(null);
  const [selectedBus, setSelectedBus] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const router = useRouter();
  useEffect(() => {
    getVehicles();
  }, []);

  async function getVehicles() {
    dispatch(setIsLoader(true));
    try {
      const response = await get("/api/iot/devices/school");
      dispatch(setIsLoader(false));

      if (response.status) {
        console.log("school full list", response.result);
        setDevices(response.result);
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Error fetching devices:", err);
    }
  }

  const handleDeviceStatusChange = (data) => {
    setDevices((prev) =>
      prev.map((device) =>
        device.device_uid === data.device_uid
          ? { ...device, status: data.isOnline ? "online" : "offline" }
          : device
      )
    );
  };

  const handleToggleStatus = (index) => {
    setDevices((prev) =>
      prev.map((device, i) =>
        i === index
          ? {
              ...device,
              status: device.status === "online" ? "offline" : "online",
            }
          : device
      )
    );
  };

  const handleSaveSchedule = (schedule) => {
    if (!selectedBus) return;
    socketRef.current?.updateSchedule(selectedBus.reader_name, {
      morning: { ...schedule.morning, enabled: true },
      evening: { ...schedule.evening, enabled: true },
    });
    setShowScheduleModal(false);
  };

  const goToDetails = (device) => {
    localStorage.setItem("selectedDevice", JSON.stringify(device));
    router.push("/dashboard/school-tracker/details");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <BusTrackerSocket
        ref={socketRef}
        busId={selectedBus?.reader_name}
        onDeviceStatusChange={handleDeviceStatusChange}
        onAckMessage={getVehicles}
      />

      {devices.length === 0 ? (
        <div className="text-center text-gray-600 mt-20">
          No device is connected
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,_minmax(300px,_1fr))]  gap-12 pl-3">
          {devices.map((device, index) => (
            <DeviceCard
              key={device.rf_reader_id}
              image={"/images/school.png"}
              device_name={device.info?.bus_name || device.location}
              device_model={device.info?.id || device.reader_name}
              status={device.status}
              onInfo={() => goToDetails(device)}
              onTurnOn={() => socketRef.current?.turnOn(device.reader_name)}
              onTurnOff={() => socketRef.current?.turnOff(device.reader_name)}
              onClearOverride={() =>
                socketRef.current?.clearOverride(device.reader_name)
              }
              onUpdateSchedule={() => {
                setSelectedBus(device);
                setShowScheduleModal(true);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Page;
