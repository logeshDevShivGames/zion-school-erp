"use client";

import Button from "@/components/ui/Button";
import DateInput from "@/components/ui/DateInput";
import FormField from "@/components/ui/FormField";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";
import { post } from "@/lib/apiClient";
import { setIsLoader } from "@/redux/slice";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import Select from "react-select";
import ModalWrapper from "./ModalWrapper";
const customStyles = {
  control: (base, state) => ({
    ...base,
    borderRadius: "8px",
    padding: "2px",
    borderColor: state.isFocused ? "#D1D5DB" : "#edf2f7",
    boxShadow: state.isFocused ? "0 0 0 1px #000" : "none",
    "&:hover": {
      borderColor: "#9CA3AF",
    },
  }),
  menuList: (base) => ({
    ...base,
    maxHeight: "200px", // overall height of dropdown
    overflowY: "auto", // scroll if more options
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? "#f3f3f3"
      : state.isFocused
      ? "#f2f2f2"
      : "white",
    color: state.isSelected ? "black" : "black",
    cursor: "pointer",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#666",
  }),
  singleValue: (base) => ({
    ...base,
    color: "#000",
  }),
};

export default function AddStudentModal({
  isOpen,
  onClose,
  onSave,
  studentDetail,
}) {
  const [formData, setFormData] = useState({
    full_name: "",
    rfid_card_number: "",
    standard_id: "",
    section_id: "",
    admission_no: "",
    parent_or_guardian_name: "",
    primary_address: "",
    secondary_address: "",
    city: "",
    state: "Tamil Nadu",
    postal_code: "",
    date_of_birth: "",
    blood_group: "",
    primary_number: "",
    secondary_number: "",
    emergency_contact_name: "",
    emergency_contact_relationship: "",
    type_of_transport_fn: "",
    transport_id_fn: "",
    type_of_transport_an: "",
    transport_id_an: "",
    photo_url: "",
    academic_year: "",
    water_limit_id: "",
  });

  const router = useRouter();
  const token = useSelector((state) => state.common.token);
  const standards = useSelector((state) => state.common.standards);
  const sections = useSelector((state) => state.common.sections);
  const transport_id = useSelector((state) => state.common.transportId);
  const transport_mode_id = useSelector((state) => state.common.transportMode);
  const waterLimit_id = useSelector((state) => state.common.waterLimitId);
  const [preview, setPreview] = useState(null);
  const isEditing = Boolean(studentDetail?.student_id);

  // console.log(standards, sections)
  console.log("water", waterLimit_id);
  const dispatch = useDispatch();

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File size should be less than 5 MB");
      return;
    }

    // Validate format
    const validTypes = ["image/jpeg", "image/png"];
    if (!validTypes.includes(file.type)) {
      alert("Only JPG and PNG formats are allowed");
      return;
    }

    setPreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setFormData({
      full_name: "",
      rfid_card_number: "",
      standard_id: "",
      section_id: "",
      admission_no: "",
      parent_or_guardian_name: "",
      primary_address: "",
      secondary_address: "",
      city: "",
      state: "",
      postal_code: "",
      date_of_birth: "",
      blood_group: "",
      primary_number: "",
      secondary_number: "",
      emergency_contact_name: "",
      emergency_contact_relationship: "",
      type_of_transport_fn: "",
      transport_id_fn: "",
      type_of_transport_an: "",
      transport_id_an: "",
      photo_url: "",
      academic_year: "",
      water_limit_id: "",
    });
  };

  useEffect(() => {
    if (studentDetail?.student_id) {
      getStudentDetails(studentDetail?.student_id);
    }
  }, [studentDetail]);

  useEffect(() => {}, []);

  async function getStudentDetails(data) {
    try {
      dispatch(setIsLoader(true));

      const response = await post("api/student/read-single-student", {
        student_id: data,
      });
      console.log(response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const responseData = response?.result[0];

        setFormData({
          full_name: responseData.full_name,
          rfid_card_number: responseData.rfid_card_number,
          standard_id: responseData.standard_id,
          section_id: responseData.section_id,
          admission_no: responseData.admission_no,
          parent_or_guardian_name: responseData.parent_or_guardian_name,
          primary_address: responseData.primary_address,
          secondary_address: responseData.secondary_address,
          city: responseData.city,
          state: responseData.state,
          postal_code: responseData.postal_code,
          date_of_birth: responseData?.date_of_birth
            ? responseData.date_of_birth.slice(0, 10)
            : "",
          blood_group: responseData.blood_group,
          primary_number: responseData.primary_number,
          secondary_number: responseData.secondary_number,
          emergency_contact_name: responseData.emergency_contact_name,
          emergency_contact_relationship:
            responseData.emergency_contact_relationship,
          type_of_transport_fn: responseData.type_of_transport_fn,
          transport_id_fn: responseData.transport_id_fn,
          type_of_transport_an: responseData.type_of_transport_an,
          transport_id_an: responseData.transport_id_an,
          photo_url: responseData.photo_url,
          academic_year: responseData.academic_year,
          water_limit_id: responseData.water_limit_id,
        });
        setPreview(responseData?.photo_url);
        // toast.success(response?.message);
      } else {
        toast.success(response?.message);
        dispatch(setIsLoader(false));

        throw new Error("Login response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching transport:", err);
    }
  }

  const handleEditSave = async () => {
    const {
      full_name,
      rfid_card_number,
      standard_id,
      section_id,
      admission_no,
      parent_or_guardian_name,
      primary_address,
      secondary_address,
      city,
      state,
      postal_code,
      date_of_birth,
      blood_group,
      primary_number,
      secondary_number,
      emergency_contact_name,
      emergency_contact_relationship,
      type_of_transport_fn: type_of_transport_fn,
      transport_id_fn,
      type_of_transport_an: type_of_transport_an,
      transport_id_an,
      photo_url,
      academic_year,
      water_limit_id,
    } = formData;

    console.log(
      !full_name,
      !rfid_card_number,
      !standard_id,
      !section_id,
      !admission_no,
      !parent_or_guardian_name,
      !primary_address,
      !city,
      !state,
      !postal_code,
      !date_of_birth,
      !blood_group,
      !primary_number,
      !emergency_contact_name,
      !emergency_contact_relationship,
      !type_of_transport_fn,
      // !transport_id_fn,
      !type_of_transport_an,
      // !transport_id_an,
      !academic_year,
      !water_limit_id
    );
    if (
      !full_name ||
      !rfid_card_number ||
      !standard_id ||
      !section_id ||
      !admission_no ||
      !parent_or_guardian_name ||
      !primary_address ||
      !city ||
      !state ||
      !postal_code ||
      !date_of_birth ||
      // !blood_group ||
      !primary_number ||
      !emergency_contact_name ||
      !emergency_contact_relationship ||
      !type_of_transport_fn ||
      // !transport_id_fn ||
      !type_of_transport_an ||
      // !transport_id_an ||
      !photo_url ||
      !academic_year ||
      !water_limit_id
    ) {
      toast.error("⚠️ Please fill all required fields.");
      return false;
    }

    const cleanedData = {
      ...formData,
      transport_id_fn: [1, 3].includes(Number(type_of_transport_fn))
        ? transport_id_fn
        : null,
    };

    try {
      const response = await post("/api/student/update-student", {
        ...cleanedData,
        student_id: studentDetail?.student_id,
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
    const {
      full_name,
      rfid_card_number,
      standard_id,
      section_id,
      admission_no,
      parent_or_guardian_name,
      primary_address,
      secondary_address,
      city,
      state,
      postal_code,
      date_of_birth,
      blood_group,
      primary_number,
      secondary_number,
      emergency_contact_name,
      emergency_contact_relationship,
      type_of_transport_fn: type_of_transport_fn,
      transport_id_fn,
      type_of_transport_an: type_of_transport_an,
      transport_id_an,
      photo_url,
      academic_year,
      water_limit_id,
    } = formData;

    console.log(
      !full_name,
      !rfid_card_number,
      !standard_id,
      !section_id,
      !admission_no,
      !parent_or_guardian_name,
      !primary_address,
      !city,
      !state,
      !postal_code,
      !date_of_birth,
      !blood_group,
      !primary_number,
      !emergency_contact_name,
      !emergency_contact_relationship,
      !type_of_transport_fn,
      // !transport_id_fn,
      !type_of_transport_an,
      // !transport_id_an,
      !academic_year,
      !water_limit_id
    );

    if (
      !full_name ||
      !rfid_card_number ||
      !standard_id ||
      !section_id ||
      !admission_no ||
      !parent_or_guardian_name ||
      !primary_address ||
      !city ||
      !state ||
      !postal_code ||
      !date_of_birth ||
      !blood_group ||
      !primary_number ||
      !emergency_contact_name ||
      !emergency_contact_relationship ||
      !type_of_transport_fn ||
      // !transport_id_fn ||
      !type_of_transport_an ||
      // !transport_id_an ||
      !academic_year ||
      !water_limit_id
    ) {
      toast.error("⚠️ Please fill all required fields.");
      return;
    }

    try {
      const response = await post("/api/student/create-student", formData);

      const { status, message } = response;
      if (status && message) {
        toast.success(message);
        onSave(formData);
        onClose();
        resetForm();
      } else {
        toast.error(message || "Something went wrong");
      }
    } catch (err) {
      console.error("API error:", err, err);
      toast.error(err?.response?.data?.details || "Error saving student");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    studentDetail?.student_id ? handleEditSave() : handleSave();
  };

  if (!isOpen) return null;

  const states = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
  ].map((s) => ({ label: s, value: s }));

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Student" : "Add New Student"}
      width="w-5/6 md:w-4/6 ">
      {/* Form */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-4 max-h-[clamp(60vh,100dvh-18rem,100vh)] md:h-full overflow-y-auto ">
          <div className="w-full h-full space-y-3 ">
            <label className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 block cursor-pointer">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-32 h-32 object-cover rounded-full mx-auto"
                />
              ) : (
                <>
                  <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3" />
                  <p className="text-gray-500 font-medium mb-1">Upload Photo</p>
                  <p className="text-gray-400 text-sm">Click to browse</p>
                </>
              )}

              <input
                type="file"
                accept="image/png, image/jpeg"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>

            <div className="bg-[#edf2f7] p-3 rounded-[10px] text-[12px] text-gray-600 leading-[1.5]">
              <strong>Photo Guidelines:</strong>
              <ul>
                <li>Max size: 5MB</li>
                <li>Format: JPG, PNG</li>
                <li>Square photo preferred</li>
              </ul>
            </div>
          </div>
          <div className=" grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 px-4 mb-3">
            {/* Left column */}
            <div className="space-y-6 col-span-full pb-4">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-blue-500 pl-3">
                Basic Information
              </h3>
            </div>
            <FormField
              id={"name"}
              label="Full Name *"
              className="md:col-span-2">
              <TextInput
                id="email"
                placeholder="Enter Student Full Name"
                value={formData.full_name || ""}
                onChange={(e) => handleChange("full_name", e.target.value)}
                required
              />
            </FormField>

            <FormField id={"rfid"} label="RFID Card Number *">
              <TextInput
                id="rfid"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="Enter RFID Card Number"
                value={formData.rfid_card_number || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("rfid_card_number", numericValue);
                }}
                required
              />
            </FormField>

            <FormField id={"date_of_birth"} label="Date of Birth *">
              <DateInput
                type="date"
                value={formData.date_of_birth || ""}
                onChange={(e) => handleChange("date_of_birth", e.target.value)}
                max={new Date().toISOString().split("T")[0]}
              />
            </FormField>

            <FormField id={"admission_no"} label="Admission No *">
              <TextInput
                id="admission_no"
                placeholder="Enter Student Admission No"
                value={formData.admission_no || ""}
                onChange={(e) => handleChange("admission_no", e.target.value)}
                required
              />
            </FormField>

            <FormField id={"standard_id"} label="Standard">
              <SelectInput
                name="standard_id"
                id="standard_id"
                value={formData.standard_id || ""}
                onChange={(e) => handleChange("standard_id", e.target.value)}
                options={[
                  { label: "Select Standard", value: "", disabled: true },
                  ...standards.map((x) => ({
                    label: x.value,
                    value: x.standard_id,
                  })),
                ]}
              />
            </FormField>

            <FormField id={"section_id"} label="Section *">
              <SelectInput
                name="section_id"
                id="section_id"
                value={formData.section_id || ""}
                onChange={(e) => handleChange("section_id", e.target.value)}
                options={[
                  { label: "Select Section", value: "", disabled: true },
                  ...sections.map((x) => ({
                    label: x.value,
                    value: x.section_id,
                  })),
                ]}
              />
            </FormField>
            <FormField id={"blood_group"} label="Blood Group *">
              <SelectInput
                name="blood_group"
                id="blood_group"
                value={formData.blood_group || ""}
                onChange={(e) => handleChange("blood_group", e.target.value)}
                options={[
                  { label: "Select Blood", value: "", disabled: true },
                  ...["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                    (x) => ({
                      label: x,
                      value: x,
                    })
                  ),
                ]}
              />
            </FormField>

            <div className="space-y-6 col-span-full mt-6 pb-2">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-green-500 pl-3">
                Parent & Contact Details
              </h3>
            </div>

            <FormField
              id={"parent_or_guardian_name"}
              label="Parent/Guardian Name *"
              className="md:col-span-2">
              <TextInput
                id="parent_or_guardian_name"
                placeholder="Enter Student Parent/Guardian Name"
                value={formData.parent_or_guardian_name || ""}
                onChange={(e) =>
                  handleChange("parent_or_guardian_name", e.target.value)
                }
                required
              />
            </FormField>

            <FormField id={"primary_number"} label="Primary Number *">
              <TextInput
                id="primary_number"
                placeholder="Enter Student Primary Number"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                value={formData.primary_number || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("primary_number", numericValue);
                }}
                required
              />
            </FormField>

            <FormField id={"secondary_number"} label="Secondary Number">
              <TextInput
                id="secondary_number"
                placeholder="Enter Student Secondary Number"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                value={formData.secondary_number || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("secondary_number", numericValue);
                }}
                required
              />
            </FormField>

            <FormField
              id={"primary_address"}
              label="Primary Address *"
              className="md:col-span-2">
              <TextInput
                id="primary_address"
                placeholder="Enter Student Primary Address"
                value={formData.primary_address || ""}
                onChange={(e) =>
                  handleChange("primary_address", e.target.value)
                }
                required
              />
            </FormField>

            <FormField
              id={"secondary_address"}
              label="Secondary Address"
              className="md:col-span-2">
              <TextInput
                id="secondary_address"
                placeholder="Enter Student Secondary Address"
                value={formData.secondary_address || ""}
                onChange={(e) =>
                  handleChange("secondary_address", e.target.value)
                }
                required
              />
            </FormField>

            <FormField id={"city"} label="City *">
              <TextInput
                id="city"
                placeholder="Enter Student City"
                value={formData.city || ""}
                onChange={(e) => handleChange("city", e.target.value)}
                required
              />
            </FormField>

            <div>
              <label className="block text-sm font-medium">State *</label>
              <Select
                defaultValue={"Tamil Nadu"}
                defaultInputValue="Tamil Nadu"
                options={states}
                value={states.find((s) => s.value === formData.state) || null}
                onChange={(selected) => handleChange("state", selected.value)}
                placeholder="Search State"
                styles={customStyles}
                className="mt-1"
              />
            </div>

            <FormField id={"postal_code"} label="Postal Code *">
              <TextInput
                id="postal_code"
                placeholder="Enter Student Postal Code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={formData.postal_code || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("postal_code", numericValue);
                }}
                required
              />
            </FormField>

            <FormField id={"academic_year"} label="Joined on *">
              <TextInput
                id="academic_year"
                placeholder="e.g. 2025"
                maxLength={4}
                type="text"
                value={formData.academic_year || ""}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("academic_year", numericValue);
                }}
                required
              />
            </FormField>

            <div className="space-y-6 col-span-full mt-6  pb-2">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-amber-500  pl-3">
                Emergency Contact
              </h3>
            </div>

            <FormField
              id={"emergency_contact_name"}
              label="Emergency Contact Name *"
              className="md:col-span-2">
              <TextInput
                id="emergency_contact_name"
                placeholder="Enter Student Emergency contact name"
                value={formData.emergency_contact_name || ""}
                onChange={(e) =>
                  handleChange("emergency_contact_name", e.target.value)
                }
                required
              />
            </FormField>

            <FormField
              id={"emergency_contact_relationship"}
              label="Emergency Relationship *">
              <TextInput
                id="emergency_contact_relationship"
                placeholder="Enter Student Emergency Contact Relationship"
                value={formData.emergency_contact_relationship || ""}
                onChange={(e) =>
                  handleChange("emergency_contact_relationship", e.target.value)
                }
                required
              />
            </FormField>
            <div className="space-y-6 col-span-full mt-4 pb-2">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-purple-500 pl-3">
                Transport & Resources
              </h3>
            </div>
            <FormField
              id={"type_of_transport_fn"}
              label="Mode of Transport (FN) *">
              <SelectInput
                name="type_of_transport_fn"
                id="type_of_transport_fn"
                value={formData.type_of_transport_fn || ""}
                onChange={(e) =>
                  handleChange("type_of_transport_fn", e.target.value)
                }
                options={[
                  { label: "Select Transport Fn", value: "", disabled: true },
                  ...(transport_mode_id || []).map((x) => ({
                    label: x.type_name,
                    value: x.transport_type_id,
                  })),
                ]}
              />
            </FormField>

            {/* <div>
              <label className="block text-sm font-medium">
                Mode of Transport (FN) *
              </label>
              <select
                value={formData.type_of_transport_fn || ""}
                onChange={(e) =>
                  handleChange("type_of_transport_fn", e.target.value)
                }
                className="w-full mt-1 px-3 py-1 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
                required
              >
                <option value="" disabled>
                  Select
                </option>
                {(transport_mode_id || []).map((bg) => (
                  <option
                    key={bg.transport_type_id}
                    value={bg.transport_type_id}
                  >
                    {bg.type_name}
                  </option>
                ))}
              </select>
            </div> */}

            {[1, 3].includes(Number(formData.type_of_transport_fn)) && (
              <div>
                <FormField id={"transport_id_fn"} label=" Transport ID (FN) *">
                  <SelectInput
                    name="transport_id_fn"
                    id="transport_id_fn"
                    value={formData.transport_id_fn || ""}
                    onChange={(e) =>
                      handleChange("transport_id_fn", e.target.value)
                    }
                    options={[
                      {
                        label: "Select Transport Id",
                        value: "",
                        disabled: true,
                      },
                      ...(transport_id || []).map((x) => ({
                        label: x,
                        value: x,
                      })),
                    ]}
                  />
                </FormField>

                {/* <label className="block text-sm font-medium">
                  Transport ID (FN) *
                </label>
                <select
                  value={formData.transport_id_fn || ""}
                  onChange={(e) =>
                    handleChange("transport_id_fn", e.target.value)
                  }
                  className="w-full mt-1 px-3 py-1 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
                  required
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {(transport_id || []).map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select> */}
              </div>
            )}

            <FormField
              id={"type_of_transport_an"}
              label="Mode of Transport (AN) *">
              <SelectInput
                name="type_of_transport_an"
                id="type_of_transport_an"
                value={formData.type_of_transport_an || ""}
                onChange={(e) =>
                  handleChange("type_of_transport_an", e.target.value)
                }
                options={[
                  { label: "Select Transport An", value: "", disabled: true },
                  ...(transport_mode_id || []).map((x) => ({
                    label: x.type_name,
                    value: x.transport_type_id,
                  })),
                ]}
              />
            </FormField>

            {/* <div>
              <label className="block text-sm font-medium">
                Mode of Transport (AN) *
              </label>
              <select
                value={formData.type_of_transport_an || ""}
                onChange={(e) =>
                  handleChange("type_of_transport_an", e.target.value)
                }
                className="w-full mt-1 px-3 py-1 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
                required
              >
                <option value="" disabled>
                  Select
                </option>
                {(transport_mode_id || []).map((bg) => (
                  <option
                    key={bg.transport_type_id}
                    value={bg.transport_type_id}
                  >
                    {bg.type_name}
                  </option>
                ))}
              </select>
            </div> */}

            {[1, 3].includes(Number(formData.type_of_transport_an)) && (
              <div>
                <FormField
                  id={"transport_id_an"}
                  label="Mode of Transport (AN) *">
                  <SelectInput
                    name="transport_id_an"
                    id="transport_id_an"
                    value={formData.transport_id_an || ""}
                    onChange={(e) =>
                      handleChange("transport_id_an", e.target.value)
                    }
                    options={[
                      {
                        label: "Select Transport Id",
                        value: "",
                        disabled: true,
                      },
                      ...(transport_id || []).map((x) => ({
                        label: x,
                        value: x,
                      })),
                    ]}
                  />
                </FormField>
              </div>
            )}

            <FormField id={"photo_url"} label="Photo URL">
              <TextInput
                id="photo_url"
                placeholder="https://photo.jpg"
                value={formData.photo_url || ""}
                onChange={(e) => handleChange("photo_url", e.target.value)}
                required
              />
            </FormField>

            <FormField id={"water_limit_id"} label="Water Limit ID *">
              <SelectInput
                name="water_limit_id"
                id="water_limit_id"
                value={formData.water_limit_id || ""}
                onChange={(e) => handleChange("water_limit_id", e.target.value)}
                options={[
                  {
                    label: "Select Water Limit",
                    value: "",
                    disabled: true,
                  },
                  ...(waterLimit_id || []).map((x) => ({
                    label: x,
                    value: x,
                  })),
                ]}
              />
            </FormField>
          </div>
        </div>
        {/* Footer - full width */}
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
            {isEditing ? "Update" : "Save"}
          </Button>
        </div>
      </form>
    </ModalWrapper>
  );
}
