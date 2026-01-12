"use client";

import React, { useEffect, useState } from "react";
import { FaWater } from "react-icons/fa";
import { Plus, Edit, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import AddWaterLimit from "@/widgets/AddWaterLimit";
import { post } from "@/lib/apiClient";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";

const WaterConfiguration = () => {
  const dispatch = useDispatch();
  const [waterLimit, setWaterLimit] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSelectedWaterLimit, setCurrentSelectedWaterLimit] = useState(
    {}
  );

  useEffect(() => {
    getWaterLimit();
  }, []);

  async function getWaterLimit() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("api/watertank/read-all-water-limit");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        setWaterLimit(result);
      } else {
        throw new Error("Login response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching transport:", err);
    }
  }

  const handleEditWaterlimit = (data) => {
    setCurrentSelectedWaterLimit(data);
    setIsModalOpen(true);
  };

  const handleWaterlimitDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete water group "${
        data?.applicable_group || data?.water_limit_id
      }"?`
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch("/api/watertank/delete-water-limit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ water_limit_id: data?.water_limit_id }),
      });

      const result = await response.json();

      if (result.status) {
        alert(result?.message || "Water limit deleted successfully");
      } else {
        alert(result?.message || "Failed to delete water limit");
      }
    } catch (err) {
      console.error("Error deleting water limit:", err);
      alert("An error occurred while deleting");
    }
  };

  const handleSave = () => {
    setIsModalOpen(false);
    setCurrentSelectedWaterLimit({});
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentSelectedWaterLimit({});
  };

  return (
    <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-6">
        <FaWater className="w-5 h-5 text-green-600" />
        <h2 className="text-lg font-semibold text-gray-900">
          Water Configuration
        </h2>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-900">Water groups</h3>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-primary hover:bg-primary-to text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
              <Plus className="w-4 h-4" />
              Add Water group
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-300">
            <table className="w-full">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-4 py-5 text-xs font-medium text-gray-500 uppercase">
                    Water id
                  </th>
                  <th className="px-4 py-5 text-xs font-medium text-gray-500 uppercase">
                    Group name
                  </th>
                  <th className="px-4 py-5 text-xs font-medium text-gray-500 uppercase">
                    Water limit
                  </th>
                  <th className="px-4 py-5 text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y text-left divide-gray-200">
                {waterLimit.map((item) => (
                  <tr key={item.water_limit_id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {item.water_limit_id}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {item.applicable_group}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {item.daily_limit_ml} ml
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-start space-x-2">
                        <Button
                          onClick={() => handleEditWaterlimit(item)}
                          textColor="text-gray-600"
                          bgColor="bg-transparent"
                          className="!p-1 hover:bg-gray-100 rounded">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleWaterlimitDelete(item)}
                          bgColor="bg-transparent"
                          textColor="text-red-600"
                          className="!p-1 hover:bg-red-50 rounded">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {waterLimit.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-6 text-gray-500">
                      No water limits found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <AddWaterLimit
          isOpen={isModalOpen}
          waterlimitDetail={currentSelectedWaterLimit}
          onClose={handleCloseModal}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default WaterConfiguration;
