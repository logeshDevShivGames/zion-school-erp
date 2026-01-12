"use client";
import React, { useState } from "react";
import Button from "@/components/ui/Button";
import { FileChartColumn, X } from "lucide-react"
import FormField from "@/components/ui/FormField";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";

const EditDeviceFirmware = ({ isOpen, onClose, onSave }) => {
    const [file, setFile] = useState(null);
    const [formData, setFormData] = useState({
        type: '',
        name: ''
    })

    if (!isOpen) return null;

    const handleFileSelect = (e) => {
        const uploadedFile = e.target.files[0];
        setFile(uploadedFile);
    };

    const handleSubmit = () => {
        if (!file) return alert("Please upload a firmware file");
        onSave(file);
        setFile(null);
        onClose();
    };

    const handleChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    return (
        <div
            className="fixed inset-0 flex items-center justify-center z-[1000] bg-black/50 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-center pb-3">
                    <h2 className="text-lg font-semibold text-gray-900">
                        {"Edit Device Firmware"}
                    </h2>
                    <Button
                        bgColor="bg-transparent"
                        onClick={onClose}
                        textColor="text-gray-500 hover:text-gray-700"
                        className="!p-0">
                        <X size={24} />
                    </Button>
                </div>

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
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button onClick={handleSubmit}>
                        Push update
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default EditDeviceFirmware;
