"use client";

import Button from "@/components/ui/Button";
import DateInput from "@/components/ui/DateInput";
import FormField from "@/components/ui/FormField";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";
import { post } from "@/lib/apiClient";
import { setIsLoader } from "@/redux/slice";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaRupeeSign } from "react-icons/fa";
import { IoClose } from "react-icons/io5";
import { MdCurrencyRupee } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";

export default function CreateFee({ isOpen, feeId, onClose, onSave }) {
  const [formData, setFormData] = useState({
    group_id: "",
    fee_name: "",
    fee_amount: "",
    rte_fee_amount: "",
    old_fee_amount: "",
    due_date: "",
    fee_details: "",
    additional_fee: "",
    additional_fee_for: "",
  });

  const dispatch = useDispatch();
  const [groups, setGroups] = useState([]);

  const handleChange = (field, value) => {
    console.log("field, value", field, value);
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    async function getGroups() {
      try {
        dispatch(setIsLoader(true));
        const response = await post("api/group/read-all-groups");
        setGroups(response.result || []);
        dispatch(setIsLoader(false));
      } catch (err) {
        toast.error("Error fetching fee details");
        console.error("Error fetching fee:", err);
      }
    }
    getGroups();
  }, []);

  const resetForm = () => {
    setFormData({
      group_id: "",
      fee_name: "",
      fee_amount: "",
      rte_fee_amount: "",
      old_fee_amount: "",
      due_date: "",
      fee_details: "",
      additional_fee: "",
      additional_fee_for: "",
    });
  };

  useEffect(() => {
    if (feeId) {
      getFeeDetails(feeId);
    } else {
      resetForm();
    }
  }, [feeId]);

  async function getFeeDetails(id) {
    try {
      dispatch(setIsLoader(true));
      const response = await post("api/fee/read-single-fee", {
        fee_id: id,
      });
      dispatch(setIsLoader(false));

      if (response.status) {
        const responseData = response?.result[0];
        setFormData({
          group_id: responseData.group_id || "",
          fee_name: responseData.fee_name || "",
          fee_amount: responseData.fee_amount || "",
          rte_fee_amount: responseData.rte_fee_amount || "",
          old_fee_amount: responseData.old_fee_amount || "",
          due_date: responseData?.due_date
            ? responseData.due_date.slice(0, 10)
            : "",
          fee_details: responseData.fee_details || "",
          additional_fee: responseData.additional_fee || "",
          additional_fee_for: responseData.additional_fee_for || "",
        });
      } else {
        toast.error(response?.message);
      }
    } catch (err) {
      toast.error("Error fetching fee details");
      console.error("Error fetching fee:", err);
    }
  }

  const handleEditSave = async () => {
    const {
      group_id,
      fee_name,
      fee_amount,
      rte_fee_amount,
      old_fee_amount,
      due_date,
      fee_details,
      additional_fee,
      additional_fee_for,
    } = formData;

    if (!group_id || !fee_name || !fee_amount || !due_date) {
      toast.error("⚠️ Please fill all required fields.");
      return false;
    }

    try {
      const response = await post("/api/fee/update-fee", {
        ...formData,
        fee_id: feeId,
      });

      const { status, message } = response;
      if (status && message) {
        toast.success(message);
        onSave();
        onClose();
        resetForm();
      } else {
        toast.error(message || "Something went wrong");
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error(err?.response?.data?.message || "Error updating fee");
    }
  };

  const handleSave = async () => {
    const {
      group_id,
      fee_name,
      fee_amount,
      rte_fee_amount,
      old_fee_amount,
      due_date,
      fee_details,
      additional_fee,
      additional_fee_for,
    } = formData;

    if (!group_id || !fee_name || !fee_amount || !due_date) {
      toast.error("⚠️ Please fill all required fields.");
      return;
    }

    try {
      const response = await post("/api/fee/create-fee", formData);

      const { status, message } = response;
      if (status && message) {
        toast.success(message);
        // onSave(formData);
        onClose();
        resetForm();
      } else {
        toast.error(message || "Something went wrong");
      }
    } catch (err) {
      console.error("API error:", err);
      toast.error(err?.response?.data?.details || "Error creating fee");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    feeId ? handleEditSave() : handleSave();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[1000] bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true">
      <div className="bg-white rounded-2xl shadow-2xl w-11/12 md:max-w-4xl lg:max-w-5xl p-6 animate-fadeIn  ]">
        {/* Header */}
        <div className="flex justify-between items-center  ">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {feeId ? "Edit Fee Structure" : "Create New Fee"}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {feeId
                ? "Update existing fee details"
                : "Add new fee structure for students"}
            </p>
          </div>
          <Button
            bgColor="bg-transparent"
            onClick={onClose}
            textColor="text-gray-400 hover:text-gray-600"
            className="!p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200">
            <IoClose size={20} />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-h-[calc(100dvh-14rem)] min-h-90 overflow-y-auto px-2 pb-2">
            {/* Basic Information Section */}
            <div className="space-y-6 md:col-span-2 lg:col-span-3">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-blue-500 pl-3">
                Basic Information
              </h3>
            </div>

            {/* Group ID */}
            <FormField
              id={"group_id"}
              label="Group *"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50">
              <SelectInput
                name="group_id"
                id="group_id"
                value={formData.group_id || ""}
                onChange={(e) => handleChange("group_id", e.target.value)}
                options={[
                  { label: "Select Group", value: "", disabled: true },
                  ...(groups || []).map((x) => ({
                    label: x.group_name,
                    value: x.group_id,
                  })),
                ]}
                required
              />
            </FormField>

            {/* Fee Name */}
            <FormField
              id={"fee_name"}
              label="Fee Name *"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50">
              <TextInput
                id="fee_name"
                placeholder="e.g., Term Fee, Admission Fee"
                value={formData.fee_name || ""}
                onChange={(e) => handleChange("fee_name", e.target.value)}
                required
              />
            </FormField>

            {/* Fee Details */}
            <FormField
              id={"fee_details"}
              label="Fee Description"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50 md:col-span-2 lg:col-span-1">
              <TextInput
                id="fee_details"
                placeholder="Brief description about the fee"
                value={formData.fee_details || ""}
                onChange={(e) => handleChange("fee_details", e.target.value)}
              />
            </FormField>

            {/* Amount Section */}
            <div className="space-y-6 md:col-span-2 lg:col-span-3 mt-4">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-green-500 pl-3">
                Fee Amounts
              </h3>
            </div>

            {/* Fee Amount */}
            <FormField
              id={"fee_amount"}
              label="Current Fee Amount *"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50">
              <TextInput
                id="fee_amount"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="0.00"
                value={formData.fee_amount || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("fee_amount", numericValue);
                }}
                className="pl-8"
                required
                iconLeft={<MdCurrencyRupee />}
              />
            </FormField>

            {/* RTE Fee Amount */}
            <FormField
              id={"rte_fee_amount"}
              label="RTE Fee Amount"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50">
              <TextInput
                id="rte_fee_amount"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="0.00"
                value={formData.rte_fee_amount || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("rte_fee_amount", numericValue);
                }}
                className="pl-8"
                iconLeft={<MdCurrencyRupee />}
              />
            </FormField>

            {/* Old Fee Amount */}
            <FormField
              id={"old_fee_amount"}
              label="Previous Fee Amount"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50">
              <TextInput
                id="old_fee_amount"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="0.00"
                value={formData.old_fee_amount || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("old_fee_amount", numericValue);
                }}
                className="pl-8"
                iconLeft={<MdCurrencyRupee />}
              />
            </FormField>

            {/* Additional Information Section */}
            <div className="space-y-6 md:col-span-2 lg:col-span-3 mt-4">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-purple-500 pl-3">
                Additional Information
              </h3>
            </div>

            {/* Due Date */}
            <FormField
              id={"due_date"}
              label="Due Date *"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50">
              <DateInput
                type="date"
                value={formData.due_date || ""}
                onChange={(e) => handleChange("due_date", e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </FormField>

            {/* Additional Fee */}
            <FormField
              id={"additional_fee"}
              label="Additional Fee"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50">
              <TextInput
                id="additional_fee"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="0.00"
                value={formData.additional_fee || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("additional_fee", numericValue);
                }}
                className="pl-8"
                iconLeft={<MdCurrencyRupee />}
              />
            </FormField>

            {/* Additional Fee For */}
            <FormField
              id={"additional_fee_for"}
              label="Additional Fee Purpose"
              className="rounded-lg p-4 border border-gray-200 bg-gray-50">
              <TextInput
                id="additional_fee_for"
                placeholder="e.g., Late fee, Lab charges"
                value={formData.additional_fee_for || ""}
                onChange={(e) =>
                  handleChange("additional_fee_for", e.target.value)
                }
              />
            </FormField>
          </div>

          {/* Footer */}
          <div className=" pt-6  flex justify-end gap-3">
            <Button
              type="button"
              onClick={onClose}
              className="border border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-gray-400 w-28 transition-all duration-200"
              bgColor="bg-white"
              textColor="text-gray-600">
              Cancel
            </Button>
            <Button
              type="submit"
              bgColor="bg-blue-600 hover:bg-blue-700"
              className="w-28 text-white shadow-lg hover:shadow-xl transition-all duration-200">
              {feeId ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
