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

  useEffect(() => {
    const storedDevice = localStorage.getItem("selectedDevice");
    if (storedDevice) {
      const parsedDevice = JSON.parse(storedDevice);
      setDeviceId(parsedDevice?.reader_name);
      getIndividualVehicle(parsedDevice?.reader_name);
    }
  }, []);

  const getIndividualVehicle = async (id) => {
    console.log("object");
    console.log("dat", id);
    if (!id) return;
    dispatch(setIsLoader(true));
    try {
      const response = await get(`/api/iot/devices/${id}`);
      if (response.status) {
        setDevice(response.result);
        console.log(response.result);
      }
    } catch (err) {
      console.error("Error fetching device:", err);
    } finally {
      dispatch(setIsLoader(false));
    }
  };

  const getStatusColor = (status) => {
    return status === "offline"
      ? "bg-red-500/20 text-red-700 border-red-300"
      : status === "standby"
      ? "bg-yellow-500/20 text-yellow-700 border-yellow-300"
      : "bg-green-500/20 text-green-700 border-green-300";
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

  const formatValue = (value) => {
    if (value === null || value === undefined || Number.isNaN(value))
      return "N/A";
    if (typeof value === "number") return value.toString();
    return value;
  };

  const InfoRow = ({ label, value }) => (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-b-0">
      <span className="text-gray-600 text-sm">{label}</span>
      <span className="text-gray-900 font-medium text-sm">
        {formatValue(value)}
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
    <div className="min-h-screen p-5">
      <BusTrackerSocket
        ref={socketRef}
        busId={device?.reader_name}
        onAckMessage={() => getIndividualVehicle(device?.reader_name)}
      />

      <div className="max-w-full mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Bus Tracker</h1>
          <p className="text-sm text-gray-600">{device?.reader_name || "-"}</p>
        </div>

        {/* Status Banner */}
        <div className="mb-8 bg-white rounded-lg p-6 shadow-md border border-gray-200 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left: Image */}
          <div className="flex-shrink-0">
            <img
              src="/images/bus.png"
              alt="Device"
              className="w-auto h-25 object-cover"
            />
          </div>

          {/* Center: Bus Info */}
          <div className="flex flex-col items-center justify-center text-center flex-1">
            <h2 className="text-md font-bold text-gray-900">
              {device?.transport?.vehicle_number || "-"}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {device?.transport?.route || "-"} Route
            </p>
            <div
              className={`mt-2 px-6 py-1 rounded-full border font-semibold text-sm ${getStatusColor(
                device?.status
              )}`}>
              {device?.status
                ? device.status.charAt(0).toUpperCase() + device.status.slice(1)
                : "N/A"}
            </div>
          </div>

          {/* Right: Control Buttons */}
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

        {/* Info Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Vehicle Info */}
          <Card icon={Route} color="text-red-500" title="Vehicle Information">
            <InfoRow label="Bus Name" value={device?.info?.bus_name} />
            <InfoRow label="Driver" value={device?.transport?.driver_name} />
            <InfoRow label="Vehicle Status" value={device?.transport?.status} />
            <InfoRow label="Location" value={device?.location} />
          </Card>

          {/* Device Status */}
          <Card icon={Smartphone} color="text-green-500" title="Device Status">
            <InfoRow label="Device Type" value={device?.info?.device_type} />
            <InfoRow label="Firmware" value={device?.info?.fw_version} />
            <InfoRow
              label="Powered"
              value={device?.info?.powered ? "Yes" : "No"}
            />
            <InfoRow
              label="RTC OK"
              value={device?.info?.rtc_ok ? "Yes" : "No"}
            />
          </Card>

          {/* GPS Info */}
          <Card icon={Satellite} color="text-blue-500" title="GPS & Location">
            <InfoRow
              label="Latitude"
              value={device?.gps?.lat ? device.gps.lat.toFixed(6) : undefined}
            />
            <InfoRow
              label="Longitude"
              value={device?.gps?.lon ? device.gps.lon.toFixed(6) : undefined}
            />
            <InfoRow
              label="Altitude"
              value={
                device?.gps?.alt !== undefined
                  ? `${device.gps.alt}m`
                  : undefined
              }
            />
            <InfoRow label="Satellites" value={device?.gps?.sats} />
          </Card>
        </div>

        {/* Technical Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card
            color="text-orange-500"
            icon={Zap}
            title="Hardware Specifications">
            <InfoRow label="Chip ID" value={device?.info?.chip_id} />
            <InfoRow label="ESP Model" value={device?.info?.esp_model} />
            <InfoRow label="ESP Cores" value={device?.info?.esp_cores} />
            <InfoRow
              label="Flash Memory"
              value={
                device?.info?.esp_flash_mb
                  ? `${device.info.esp_flash_mb}MB`
                  : undefined
              }
            />
            <InfoRow label="ESP SDK" value={device?.info?.esp_sdk} />
            <InfoRow
              label="IP Address"
              value={
                device?.info?.ip
                  ? device.info.ip.replace("+IPADDR: ", "")
                  : undefined
              }
            />
          </Card>

          <Card icon={Wifi} color="text-green-500" title="Connectivity Details">
            <InfoRow label="IMEI" value={device?.info?.imei} />
            <InfoRow label="CCID" value={device?.info?.ccid} />
            <InfoRow label="IMSI" value={device?.info?.imsi} />
            <InfoRow label="Operator Code" value={device?.info?.op} />
            <InfoRow
              label="GPS Locked"
              value={device?.info?.gps_locked ? "Yes" : "No"}
            />
            <InfoRow
              label="Signal Strength"
              value={
                device?.info?.rs !== undefined
                  ? `${device.info.rs}/31`
                  : undefined
              }
            />
          </Card>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card color="text-brown-500" icon={Clock} title="System Status">
            <InfoRow
              label="Uptime"
              value={
                device?.heartbeat?.up !== undefined
                  ? `${device.heartbeat.up}s`
                  : undefined
              }
            />
            <InfoRow label="RTC Time" value={device?.info?.rtc_time} />
            <InfoRow
              label="Last Seen"
              value={
                device?.lastSeen
                  ? new Date(device.lastSeen).toLocaleString()
                  : undefined
              }
            />
          </Card>

          <Card color="text-purple-500" icon={Users} title="Occupancy">
            <InfoRow
              label="Students Onboard"
              value={device?.heartbeat?.students}
            />
            <InfoRow label="Drivers" value={device?.heartbeat?.drivers} />
          </Card>

          <Card
            color="text-violet-500"
            icon={Smartphone}
            title="Reader Information">
            <InfoRow label="Reader ID" value={device?.rf_reader_id} />
            <InfoRow label="Reader Type" value={device?.reader_for} />
            <InfoRow
              label="Created"
              value={
                device?.created_at
                  ? new Date(device.created_at).toLocaleDateString()
                  : undefined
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
