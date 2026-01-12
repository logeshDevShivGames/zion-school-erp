"use client";
import React from "react";
import { useSelector } from "react-redux";

export default function IndividualDetailsDrawer({ isOpen, employee, onClose }) {
  console.log("isopne", isOpen, !isOpen || !employee, employee);
  const transport_mode_id = useSelector((state) => state.common.transportMode);

  if (!isOpen || !employee) return null;

  return (
    <div
      className={`fixed inset-0 z-[1000] flex justify-end transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto rounded-l-2xl">
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition"
          onClick={onClose}
        >
          ✕
        </button>

        <h2 className="text-xl font-semibold mb-6 border-b pb-3 text-gray-800">
          🎓 {employee?.heading}
        </h2>

        <img
          className="h-30 w-30 rounded-full mx-auto mb-4"
          src={employee?.photo_url || '/images/profile_image.png'}
          alt="avatar"
        />
        <div className="space-y-4">
          {Object.entries(employee?.details).map(([key, value], index) => (
            <Detail key={index} label={key} value={value} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition">
      <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
        {label}
      </p>
      <p className="text-sm text-gray-800 font-semibold mt-1">{value || "—"}</p>
    </div>
  );
}
