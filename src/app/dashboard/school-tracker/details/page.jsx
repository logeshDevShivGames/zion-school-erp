"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Wifi,
  Zap,
  Users,
  Route,
  Clock,
  Smartphone,
  Satellite,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { get } from "@/lib/apiClient";
import BusTrackerSocket from "@/socket/BusTrackerSocket";
import ScheduleModal from "@/widgets/ScheduleModal";

export default function BusTrackerDetails() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [device, setDevice] = useState(null);
  const [deviceId, setDeviceId] = useState(null);
  const socketRef = useRef(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedBus, setSelectedBus] = useState(null);

  useEffect(() => {
    const storedDevice = localStorage.getItem("selectedDevice");
    if (storedDevice) {
      const parsedDevice = JSON.parse(storedDevice);
      setDeviceId(parsedDevice?.reader_name);
      getIndividualDevice(parsedDevice?.reader_name);
    } else {
      // fallback for testing with given sample data
      setDevice({
        rf_reader_id: 3,
        reader_name: "school-tracker-F80134DD2568",
        location: "MAIN GATE",
        reader_for: "school",
        created_at: "2025-09-03T18:20:05.000Z",
        status: "standby",
        lastSeen: 1762513552556,
        info: null,
        gps: null,
        heartbeat: {
          id: "school-tracker-F80134DD2568",
          device_type: "school-tracker",
          powered: false,
          rssi: -47,
          up: 5880,
          override_active: false,
        },
      });
    }
  }, []);

  const getIndividualDevice = async (id) => {
    if (!id) return;
    dispatch(setIsLoader(true));
    try {
      const response = await get(`/api/iot/devices/${id}`);
      if (response.status) {
        setDevice(response.result);
      }
    } catch (err) {
      console.error("Error fetching device:", err);
    } finally {
      dispatch(setIsLoader(false));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "offline":
        return "bg-red-500/20 text-red-700 border-red-300";
      case "standby":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-300";
      default:
        return "bg-green-500/20 text-green-700 border-green-300";
    }
  };

  const Card = ({ icon: Icon, color, title, children, className = "" }) => (
    <div
      className={`bg-white rounded-lg p-6 shadow-md border border-gray-200 ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <Icon className={`w-5 h-5 ${color}`} />
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      </div>
      {children}
    </div>
  );

  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-b-0">
      <span className="text-gray-600 text-sm">{label}</span>
      <span className="text-gray-900 font-medium text-sm">
        {value !== undefined && value !== null ? value : "N/A"}
      </span>
    </div>
  );

  const handleSaveSchedule = (schedule) => {
    if (!selectedBus) return;
    socketRef.current?.updateSchedule(selectedBus.reader_name, {
      morning: { ...schedule.morning, enabled: true },
      evening: { ...schedule.evening, enabled: true },
    });
    setShowScheduleModal(false);
  };

  return (
    <div className="min-h-screen p-5 bg-gray-50">
      <BusTrackerSocket
        ref={socketRef}
        busId={device?.reader_name}
        onAckMessage={() => getIndividualDevice(device?.reader_name)}
      />

      <div className="max-w-full mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            School Tracker
          </h1>
          <p className="text-sm text-gray-600">{device?.reader_name || "-"}</p>
        </div>

        {/* Status */}
        <div className="mb-8 bg-white rounded-lg p-6 shadow-md border border-gray-200 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-shrink-0">
            <img
              src="/images/school.png"
              alt="Device"
              className="w-auto h-25 object-cover"
            />
          </div>
          <div className="flex flex-col items-center justify-center text-center flex-1">
            <div>
              <h2 className="text-md font-bold text-gray-900">
                {device?.location || "-"}
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {device?.reader_for ? device.reader_for.toUpperCase() : "-"}{" "}
                Reader
              </p>
            </div>
            <div
              className={`mt-2 px-6 py-1 rounded-full border font-semibold ${getStatusColor(
                device?.status
              )}`}>
              {device?.status
                ? device.status.charAt(0).toUpperCase() + device.status.slice(1)
                : "N/A"}
            </div>
          </div>

          <div className="flex flex-col sm:grid sm:grid-cols-2 gap-2 text-right ml-auto min-w-[300px]">
            <button
              onClick={() => socketRef.current?.turnOn(device?.reader_name)}
              disabled={!device}
              className="bg-green-500 hover:bg-green-600 text-white text-xs py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed">
              Turn ON
            </button>
            <button
              onClick={() => socketRef.current?.turnOff(device?.reader_name)}
              disabled={!device}
              className="bg-red-500 hover:bg-red-600 text-white text-xs py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed">
              Turn OFF
            </button>
            <button
              onClick={() =>
                socketRef.current?.clearOverride(device?.reader_name)
              }
              disabled={!device}
              className="bg-yellow-400 hover:bg-yellow-500 text-black text-xs py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed">
              Clear Manual Override
            </button>
            <button
              onClick={() => {
                setSelectedBus(device);
                setShowScheduleModal(true);
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white text-xs py-2 rounded-lg transition">
              Update Schedule
            </button>
          </div>
        </div>

        {/* Info Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Device Info */}
          <Card icon={Smartphone} color="text-green-500" title="Device Info">
            <InfoRow label="Reader ID" value={device?.rf_reader_id} />
            <InfoRow label="Device Name" value={device?.reader_name} />
            <InfoRow label="Reader Type" value={device?.reader_for} />
            <InfoRow label="Location" value={device?.location} />
            <InfoRow
              label="Powered"
              value={device?.heartbeat?.powered ? "Yes" : "No"}
            />
          </Card>

          {/* Connectivity */}
          <Card icon={Wifi} color="text-blue-500" title="Connectivity">
            <InfoRow
              label="Device Type"
              value={device?.heartbeat?.device_type}
            />
            <InfoRow
              label="Signal Strength"
              value={
                device?.heartbeat?.rssi !== undefined
                  ? `${device.heartbeat.rssi} dBm`
                  : "N/A"
              }
            />
            <InfoRow
              label="Override Active"
              value={device?.heartbeat?.override_active ? "Yes" : "No"}
            />
          </Card>

          {/* System */}
          <Card icon={Clock} color="text-orange-500" title="System Status">
            <InfoRow
              label="Uptime"
              value={
                device?.heartbeat?.up !== undefined
                  ? `${device.heartbeat.up}s`
                  : "N/A"
              }
            />
            <InfoRow
              label="Last Seen"
              value={
                device?.lastSeen
                  ? new Date(device.lastSeen).toLocaleString()
                  : "N/A"
              }
            />
            <InfoRow
              label="Created At"
              value={
                device?.created_at
                  ? new Date(device.created_at).toLocaleDateString()
                  : "N/A"
              }
            />
          </Card>
        </div>
      </div>

      <ScheduleModal
        show={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        onSave={handleSaveSchedule}
      />
    </div>
  );
}
