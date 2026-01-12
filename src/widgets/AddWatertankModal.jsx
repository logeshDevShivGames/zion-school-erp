"use client";

import { post } from "@/lib/apiClient";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import { useSelector } from "react-redux";

export default function AddWatertankModal({
  isOpen,
  onClose,
  onSave,
  watertankDetail,
}) {
  const [formData, setFormData] = useState({
    tank_name: "",
    capacity: "",
    location: "",
  });

  const token = useSelector((state) => state.common.token);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      tank_name: "",
      capacity: "",
      location: "",
    });
  };

  useEffect(() => {
    if (watertankDetail?.tank_id) {
      getWatertankDetails(watertankDetail?.tank_id);
    } else {
      resetForm();
    }
  }, [watertankDetail]);

  async function getWatertankDetails(tankId) {
    try {
      const response = await post("/api/watertank/read-single-watertank", {
        tank_id: tankId,
      });
      if (response.status) {
        const responseData = response?.result[0];
        setFormData({
          tank_name: responseData?.tank_name ?? "",
          capacity: responseData?.capacity ?? "",
          location: responseData?.location ?? "",
        });
      } else {
        toast.error(response?.message || "Failed to load tank details");
      }
    } catch (err) {
      toast.error("Error fetching tank details");
      console.error(err);
    }
  }

  const handleEditSave = async () => {
    const { tank_name, capacity, location } = formData;
    if (!tank_name || !capacity || !location) {
      toast.error("⚠️ Please fill all required fields.");
      return;
    }

    try {
      const response = await post("/api/watertank/update-watertank", {
        tank_id: watertankDetail?.tank_id,
        tank_name,
        capacity,
        location,
      });

      if (response.status) {
        toast.success(response.message);
        onSave();
        onClose();
        resetForm();
      } else {
        toast.error(response?.message || "Update failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating tank");
    }
  };

  const handleSave = async () => {
    const { tank_name, capacity, location } = formData;
    if (!tank_name || !capacity || !location) {
      toast.error("⚠️ Please fill all required fields.");
      return;
    }

    try {
      const response = await post(
        "/api/watertank/create-watertank",
        { tank_name, capacity, location },
        { headers: { token } }
      );

      if (response.status) {
        toast.success(response.message);
        onSave();
        onClose();
        resetForm();
      } else {
        toast.error(response?.message || "Creation failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error creating tank");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    watertankDetail?.tank_id ? handleEditSave() : handleSave();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[1000] bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fadeIn">
        {/* Header */}
        <div className="flex justify-between items-center pb-3">
          <h2 className="text-lg font-semibold text-gray-900">
            {watertankDetail?.tank_id ? "Edit Watertank" : "Add New Watertank"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <IoClose size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Tank name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.tank_name}
              onChange={(e) => handleChange("tank_name", e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="Enter tank name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Capacity <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.capacity}
              onChange={(e) => handleChange("capacity", e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="Enter capacity"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleChange("location", e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="Enter location"
              required
            />
          </div>

          {/* Footer */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
