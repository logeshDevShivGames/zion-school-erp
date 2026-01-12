"use client";

import { get } from "@/lib/apiClient";
import { setIsLoader } from "@/redux/slice";
import BusTrackerSocket from "@/socket/BusTrackerSocket";
import React, { useState, useRef, useEffect } from "react";
import { PiEyeFill } from "react-icons/pi";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import ScheduleModal from "@/widgets/ScheduleModal";
import DeviceCard from "@/components/DeviceCard";

const Page = () => {
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const router = useRouter();
  const [devices, setDevices] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  useEffect(() => {
    getVehicles();
  }, []);

  async function getVehicles() {
    dispatch(setIsLoader(true));
    try {
      const response = await get("/api/iot/devices/vehicle");
      dispatch(setIsLoader(false));

      if (response.status) {
        console.log("full list", response.result);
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

  const goToDetails = (device) => {
    localStorage.setItem("selectedDevice", JSON.stringify(device));
    router.push("/dashboard/bus-tracker/details");
  };

  const handleSaveSchedule = (schedule) => {
    if (!selectedBus) return;
    socketRef.current?.updateSchedule(selectedBus.reader_name, {
      morning: { ...schedule.morning, enabled: true },
      evening: { ...schedule.evening, enabled: true },
    });
    setShowScheduleModal(false);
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
          No devices connected
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,_minmax(280px,_1fr))] gap-8">
          {devices.map((device) => (
            <DeviceCard
              key={device.rf_reader_id}
              image={"/images/bus.png"}
              device_name={device.info?.bus_name || device.device_name}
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

      {/* 🕓 Schedule Modal */}
      <ScheduleModal
        show={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        onSave={handleSaveSchedule}
      />
    </div>
  );
};

export default Page;
