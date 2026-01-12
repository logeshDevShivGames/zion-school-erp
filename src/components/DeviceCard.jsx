import React from "react";
import { PiEyeFill } from "react-icons/pi";

const DeviceCard = ({
  device_name,
  device_model,
  status,
  onTurnOn,
  onTurnOff,
  onClearOverride,
  onUpdateSchedule,
  onInfo,
  image,
}) => {
  const getStatusColor = (status) => {
    return status === "offline"
      ? "bg-red-500/20 text-red-700 border-red-300"
      : status === "standby"
      ? "bg-yellow-500/20 text-yellow-700 border-yellow-300"
      : "bg-green-500/20 text-green-700 border-green-300";
  };

  const getLabelType = (type) => {
    if (!type) return { label: "UNKNOWN", color: "bg-gray-200 text-gray-700" };

    const lower = type.toLowerCase();
    if (lower.includes("wifi"))
      return { label: "WIFI", color: "bg-green-100 text-green-700" };
    else return { label: "SIM", color: "bg-amber-100 text-amber-700" };
  };
  const { label, color } = getLabelType(device_model);

  return (
    <div className="relative flex flex-col gap-4 p-4 rounded-lg shadow-md border border-gray-200 bg-white hover:shadow-lg hover:scale-[1.02] transition-all">
      <div className="flex items-center gap-4">
        <img src={image} alt="Device" className="w-auto h-14 object-cover" />
        <div>
          <h2 className="text-md font-semibold text-gray-800">
            {device_name || "Unknown tracker"}
          </h2>
          <p className="text-xs text-gray-500">{device_model}</p>
        </div>
      </div>

      <label
        className={`absolute top-2 right-2 flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded font-medium border border-transparent ${color}`}>
        {label}
      </label>

      <div className="flex justify-between items-center">
        <span
          className={`px-2 py-1 rounded-md text-xs font-semibold ${getStatusColor(
            status
          )}`}>
          {status === "online"
            ? "Online"
            : status === "standby"
            ? "Standby"
            : "Offline"}
        </span>
        <div className="flex item-center gap-2 ">
          <button
            onClick={onInfo}
            className="flex items-center gap-1 text-xs px-2 py-1 bg-blue-100 rounded hover:bg-blue-200 text-blue-700">
            <PiEyeFill size={15} />
            View
          </button>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={status === "online"}
              onChange={(e) => {
                if (e.target.checked) onTurnOn();
                else onTurnOff();
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-green-500 transition-all"></div>
            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-md peer-checked:translate-x-5 transition-transform"></div>
          </label>
        </div>
      </div>
    </div>
  );
};

export default DeviceCard;
