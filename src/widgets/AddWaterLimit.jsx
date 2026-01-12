"use client";

import { post } from "@/lib/apiClient";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import { useSelector } from "react-redux";

export default function AddWaterLimit({
  isOpen,
  onClose,
  onSave,
  waterlimitDetail,
}) {
  const [formData, setFormData] = useState({
    applicable_group: "",
    daily_limit_ml: "",
  });
  const router = useRouter();
  const token = useSelector((state) => state.common.token);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      applicable_group: "",
      daily_limit_ml: "",
    });
  };

  useEffect(() => {
    console.log(waterlimitDetail);
    if (waterlimitDetail?.water_limit_id) {
      getWaterlimitDetails(waterlimitDetail?.water_limit_id);
      console.log("object");
    }
  }, [waterlimitDetail]);

  async function getWaterlimitDetails(data) {
    try {
      const response = await post("api/watertank/read-single-water-limit", {
        water_limit_id: data,
      });
      if (response.status) {
        const responseData = response?.result[0];

        setFormData({
          applicable_group: responseData?.applicable_group,
          daily_limit_ml: responseData?.daily_limit_ml,
        });

        // toast.success(response?.message);
      } else {
        toast.success(response?.message);

        throw new Error("Login response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching transport:", err);
    }
  }

  const handleEditSave = async () => {
    const { applicable_group, daily_limit_ml } = formData;
    // console.log("sta", standard);
    if (!applicable_group || !daily_limit_ml) {
      toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/watertank/update-water-limit", {
        applicable_group: applicable_group,
        daily_limit_ml: daily_limit_ml,
        water_limit_id: waterlimitDetail?.water_limit_id,
      });

      console.log(response);

      const { status, message } = response;
      // const { token: otp, ...user } = loginData;
      // console.log(status, token)
      if (status && message) {
        toast.success(message);
        onSave();
        onClose();
        resetForm();
      } else {
        toast.error(message);

        throw new Error("Login response invalid");
      }
    } catch (err) {
      console.error("Login error:", err);
      toast.error(err?.response?.data?.message);
    }
  };

  const handleSave = async () => {
    // e.preventDefault();

    const { applicable_group, daily_limit_ml } = formData;

    if (!applicable_group || !daily_limit_ml) {
      return alert("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post(
        "/api/watertank/create-water-limit",
        {
          applicable_group: applicable_group,
          daily_limit_ml: daily_limit_ml,
        },
        {
          headers: {
            token: token,
          },
        }
      );

      console.log(response);

      const { status, message } = response;
      // const { token: otp, ...user } = loginData;
      // console.log(status, token)
      if (status && message) {
        toast.success(message);
        onSave();
        onClose();
        resetForm();
      } else {
        toast.error(message);

        throw new Error("Login response invalid");
      }
    } catch (err) {
      console.error("Login error:", err);
      toast.error(err?.response?.data?.message);

      setErrors((prev) => ({
        ...prev,
        general:
          err?.response?.data?.message || "Login failed. Please try again.",
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    waterlimitDetail?.water_limit_id ? handleEditSave() : handleSave();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[1000] bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fadeIn">
        {/* Header */}
        <div className="flex justify-between items-center pb-3">
          <h2 className="text-lg font-semibold text-gray-900">
            Add New Waterlimit
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-gray-500 hover:text-gray-700 transition">
            <IoClose size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Group name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.applicable_group}
              onChange={(e) => handleChange("applicable_group", e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="e.g. 1st std to 5th std"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Water limit (ml) <span className="text-red-500">*</span>
            </label>
            {/* <select
                            value={formData.daily_limit_ml}
                            onChange={(e) => handleChange("daily_limit_ml", e.target.value)}
                            className="w-full mt-1 px-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none bg-gray-50"
                            required
                        >
                            <option value="" disabled>Select water limit</option>
                            {['100', '200', '300', '400', '500', '600', '700', '800', '900'].map((item) => (
                                <option value={item} key={item}>{item}</option>

                            ))}
                        </select> */}

            <input
              type="text"
              value={formData.daily_limit_ml}
              onChange={(e) => handleChange("daily_limit_ml", e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
              placeholder="e.g. 100"
              required
            />
          </div>

          {/* Footer */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 transition">
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
