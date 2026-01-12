"use client";
import React, { useState } from "react";
import Button from "@/components/ui/Button";
import { FileChartColumn, X } from "lucide-react";
import FormField from "@/components/ui/FormField";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";
import { post } from "@/lib/apiClient";
import toast from "react-hot-toast";
import ModalWrapper from "./ModalWrapper";

const AddFirmware = ({ isOpen, onClose, onSave }) => {
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    type: "",
    name: "",
    version: "",
  });

  if (!isOpen) return null;

  const handleFileSelect = (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
  };

  const handleSubmit = async () => {
    if (!file) return alert("Please upload a firmware file");

    const payload = new FormData();
    payload.append("file_name", formData.name);
    payload.append("version", formData.version);
    payload.append("type", formData.type);
    payload.append("file", file);

    await handleSaveBus(payload);
    if (onSave) onSave();
    setFile(null);
    onClose();
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveBus = async (payload) => {
    console.log(payload);
    try {
      const response = await post("/api/firmware/add", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("Uploaded:", response);
      if (response.status) {
        toast.success(response?.message || "Firmware created successfully");
      }
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={"Add Firmware"}
      width="w-3/4 sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3">
      {/* Upload field */}
      <div
        className="border-2 border-dashed border-gray-300 rounded-xl p-10 bg-gray-50 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-500 transition"
        onClick={() => document.getElementById("firmwareInput").click()}>
        {/* Icon */}
        <div className="w-14 h-14 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5-5m0 0l5 5m-5-5v12"
            />
          </svg>
        </div>

        <h3 className="text-lg font-semibold text-gray-800">
          Upload New Firmware
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Drop your firmware files here or click to browse
        </p>

        {/* Select files button */}
        <button className="flex item-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 transition">
          <FileChartColumn size={15} />
          Select Files
        </button>

        {/* Hidden file input */}
        <input
          id="firmwareInput"
          type="file"
          accept=".bin"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Show selected file */}
      {file && (
        <p className="text-sm text-green-600 mt-3 text-center">
          Selected: <b>{file.name}</b> ({(file.size / 1024).toFixed(2)} KB)
        </p>
      )}
      <div className="space-y-2 pt-5">
        <FormField label="File Name *" id="name">
          <TextInput
            id="name"
            name="name"
            value={formData.name}
            placeholder={"Enter file name"}
            onChange={(e) => handleChange("name", e.target.value)}
            required
          />
        </FormField>

        <FormField label="Version *" id="version">
          <TextInput
            id="version"
            name="version"
            value={formData.version}
            placeholder={"Enter version"}
            onChange={(e) => handleChange("version", e.target.value)}
            required
          />
        </FormField>

        <FormField label="Type *" id="type">
          <SelectInput
            name="type"
            id="type"
            value={formData.type || ""}
            onChange={(e) => handleChange("type", e.target.value)}
            options={[
              { label: "Select Type", value: "", disabled: true },
              { label: "Bus", value: "bus" },
              { label: "School", value: "school" },
              { label: "Water", value: "water" },
            ]}
          />
        </FormField>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 mt-6">
        <Button
          bgColor="bg-gray-200"
          textColor="text-gray-700"
          onClick={onClose}>
          Cancel
        </Button>

        <Button onClick={handleSubmit}>Upload</Button>
      </div>
    </ModalWrapper>
  );
};

export default AddFirmware;
