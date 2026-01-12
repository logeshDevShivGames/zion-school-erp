"use client";

import React, { useState } from "react";
import { BiSolidMessageEdit } from "react-icons/bi";
import { MdPreview } from "react-icons/md";
import { MdDeleteSweep } from "react-icons/md";

const DeviceCard = ({
  device_name,
  device_model,
  device_uid,
  statusColor,
  image,
  status,
  highlighted,
  onEdit,
  onInfo,
  onToggleStatus,
}) => {
  return (
    <div
      className={
        "flex items-center justify-between p-4 rounded-2xl shadow-md transition-all border border-gray-200 bg-white hover:shadow-lg hover:scale-[1.02] cursor-pointer"
      }
    >
      {/* Left section */}
      <div className="flex items-center gap-4 relative right-12">
        <img src={image} alt="Device" className="w-auto h-15 object-cover" />
        <div>
          <h2 className="text-lg font-semibold text-gray-800">{device_name}</h2>
          <p className="text-sm text-gray-600">{device_model}</p>
          <p className="text-xs text-gray-500">{device_uid}</p>
        </div>
      </div>

      {/* Right section */}
      <div className="flex flex-col items-end gap-2">
        {/* Online Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-700">Online</span>
          <button
            onClick={onToggleStatus}
            className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
              status === "online" ? "bg-green-500" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                status === "online" ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-1">
          <button
            onClick={onInfo}
            className="px-2 py-1 text-xs bg-red-300 rounded hover:bg-gray-200"
          >
            <MdDeleteSweep />
          </button>
          <button
            onClick={onEdit}
            className="px-2 py-1 text-xs bg-blue-400 text-white rounded hover:bg-blue-500"
          >
            <BiSolidMessageEdit color="white" />
          </button>
        </div>
      </div>
    </div>
  );
};

const Page = () => {
    
  const [devices, setDevices] = useState([
    {
      device_name: "Tank 1",
      device_model: "Water tracker 3",
      device_uid: "165451654",
      statusColor: "green",
      image: "/images/water_tank.png",
      highlighted: true,
      status: "online",
    },
    {
      device_name: "Tank 2",
      device_model: "Water tracker 2",
      device_uid: "159465146",
      statusColor: "red",
      image: "/images/water_tank.png",
      status: "offline",
    },
  ]);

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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {devices.length === 0 ? (
        <div className="text-center text-gray-600 mt-20">
          No device is connected
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,_minmax(300px,_1fr))]  gap-12 pl-3">
          {devices.map((device, index) => (
            <DeviceCard
              key={index}
              {...device}
              onEdit={() => console.log("Edit:", device.device_name)}
              onInfo={() => console.log("Info:", device.device_name)}
              onToggleStatus={() => handleToggleStatus(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Page;
