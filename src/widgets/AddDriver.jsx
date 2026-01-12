"use client";

import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";
import { post } from "@/lib/apiClient";
import { message } from "antd";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import { useSelector } from "react-redux";
import ModalWrapper from "./ModalWrapper";
const roles = [
  { value: "driver", label: "Driver" },
  { value: "attender", label: "Attender" },
  { value: "manager", label: "Manager" },
];
const status = [
  { value: "1", label: "Active" },
  { value: "0", label: "InActive" },
];

export default function AddDriver({
  isOpen,
  transportDetail,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(transportDetail?.driver_id);

  const [formData, setFormData] = useState({
    driver_name: "",
    phone_number: "",
    status: "",
    rfid_card_number: "",
    driver_type: "",
  });
  const router = useRouter();
  const token = useSelector((state) => state.common.token);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      driver_name: "",
      phone_number: "",
      status: "",
    });
  };

  useEffect(() => {
    if (transportDetail?.driver_id) {
      getTransportDetails(transportDetail?.driver_id);
    }
  }, [transportDetail]);

  async function getTransportDetails(data) {
    console.log("hi");

    try {
      const response = await post("api/driver/read-single-driver", {
        driver_id: data,
      });
      console.log(response);
      if (response.status) {
        const responseData = response?.result[0];

        setFormData({
          driver_name: responseData?.name,
          phone_number: responseData?.phone_number,
          status: String(responseData?.status),
          rfid_card_number: responseData?.rfid_card_number,
          driver_type: responseData?.driver_type,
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
    const { driver_name, phone_number, status, rfid_card_number, driver_type } =
      formData;

    if (
      !driver_name ||
      !phone_number ||
      !status ||
      !rfid_card_number ||
      !driver_type
    ) {
      toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/driver/update-driver", {
        name: driver_name,
        phone_number: phone_number,
        status: status,
        driver_id: transportDetail?.driver_id,
        rfid_card_number: rfid_card_number,
        driver_type: driver_type,
      });

      console.log(response);

      const { status: apiStatus, message } = response;
      // const { token: otp, ...user } = loginData;
      // console.log(status, token)
      if (apiStatus && message) {
        toast.success(message);
        onSave(formData);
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
    const { driver_name, phone_number, status, rfid_card_number, driver_type } =
      formData;
    console.log(driver_name, phone_number, status);

    if (
      !driver_name ||
      !phone_number ||
      !status ||
      !rfid_card_number ||
      !driver_type
    ) {
      return alert("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post(
        "/api/driver/create-driver",
        {
          name: driver_name,
          phone_number: phone_number,
          status: status,
          rfid_card_number: rfid_card_number,
          driver_type: driver_type,
        },
        {
          headers: {
            token: token,
          },
        }
      );

      console.log(response);

      const { status: apiStatus, message } = response;
      // const { token: otp, ...user } = loginData;
      // console.log(status, token)
      if (apiStatus && message) {
        toast.success(message);
        onSave(formData);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    transportDetail?.driver_id ? handleEditSave() : handleSave();
  };

  if (!isOpen) return null;

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Driver" : "Add New Driver"}
      width="w-3/4 sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3">
      {/* Form */}
      <form onSubmit={(e) => handleSubmit(e)} className=" space-y-4">
        <div className=" grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 ">
          <div className="space-y-6 col-span-full pb-2">
            <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-blue-500 pl-3">
              Basic Information
            </h3>
          </div>
          <FormField id={"driver_name"} label="Driver name *">
            <TextInput
              id="driver_name"
              placeholder="Driver Name"
              value={formData.driver_name || ""}
              onChange={(e) => handleChange("driver_name", e.target.value)}
            />
          </FormField>

          <FormField id={"phone_number"} label="Phone number *">
            <TextInput
              type="text"
              id="phone_number"
              placeholder="e.g. 9879879879"
              value={formData.phone_number || ""}
              maxLength={10}
              onChange={(e) => {
                const numericValue = e.target.value.replace(/\D/g, "");
                handleChange("phone_number", numericValue);
              }}
            />
          </FormField>

          <FormField id={"rfid_card_number"} label="Rfid card number *">
            <TextInput
              type="text"
              id="rfid_card_number"
              placeholder="e.g. 9879879879"
              maxLength={10}
              value={formData.rfid_card_number || ""}
              onChange={(e) => {
                const numericValue = e.target.value.replace(/\D/g, "");
                handleChange("rfid_card_number", numericValue);
              }}
            />
          </FormField>

          <FormField id={"driver_type"} label="Type *">
            <SelectInput
              name="driver_type"
              id="driver_type"
              value={formData.driver_type || ""}
              onChange={(e) => handleChange("driver_type", e.target.value)}
              options={[
                { label: "Select type", value: "", disabled: true },
                ...roles.map((x) => ({
                  label: x.label,
                  value: x.value,
                })),
              ]}
            />
          </FormField>

          <FormField id={"status"} label="Status *">
            <SelectInput
              name="status"
              id="status"
              value={formData.status || ""}
              onChange={(e) => handleChange("status", e.target.value)}
              options={[
                { label: "Select Status", value: "", disabled: true },
                ...status.map((x) => ({
                  label: x.label,
                  value: x.value,
                })),
              ]}
            />
          </FormField>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            onClick={onClose}
            className="border border-gray-300 text-gray-600 hover:bg-gray-100 w-24"
            bgColor="bg-white text-black"
            textColor="text-gray-600">
            Cancel
          </Button>
          <Button
            type="submit"
            bgColor=" bg-primary hover:bg-primary-to"
            className="w-24">
            Save
          </Button>
        </div>
      </form>
    </ModalWrapper>
  );
}
