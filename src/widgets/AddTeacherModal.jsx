"use client";

import Button from "@/components/ui/Button";
import DateInput from "@/components/ui/DateInput";
import FormField from "@/components/ui/FormField";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";
import { post } from "@/lib/apiClient";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import { useSelector } from "react-redux";
import Select from "react-select";
import ModalWrapper from "./ModalWrapper";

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

export default function AddTeacherModal({
  isOpen,
  onClose,
  onSave,
  teacherDetail,
}) {
  const token = useSelector((state) => state.common.token);
  const department = useSelector((state) => state.common.department);
  const designation = useSelector((state) => state.common.designation);
  const isEditing = Boolean(teacherDetail?.teacher_id);
  const [preview, setPreview] = useState(null);
  const standards = useSelector((state) => state.common.standards);
  const sections = useSelector((state) => state.common.sections);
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

  const [formData, setFormData] = useState({
    emp_no: "",
    full_name: "",
    education: "",
    designation: "",
    department: "",
    address_line_1: "",
    address_line_2: "",
    city: "",
    state: "",
    postal_code: "",
    date_of_birth: "",
    blood_group: "",
    primary_contact: "",
    alternative_contact: "",
    emergency_contact_name: "",
    emergency_relationship: "",
    photo_url: "",
    rfid_tag_number: "",
    standard_id: "",
    section_id: "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      emp_no: "",
      full_name: "",
      education: "",
      designation: "",
      department: "",
      address_line_1: "",
      address_line_2: "",
      city: "",
      state: "",
      postal_code: "",
      date_of_birth: "",
      blood_group: "",
      primary_contact: "",
      alternative_contact: "",
      emergency_contact_name: "",
      emergency_relationship: "",
      photo_url: "",
      rfid_tag_number: "",
    });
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
  useEffect(() => {
    if (teacherDetail?.teacher_id) {
      getTeacherDetails(teacherDetail.teacher_id);
    }
  }, [teacherDetail]);

  async function getTeacherDetails(teacher_id) {
    try {
      const response = await post("api/teacher/read-single-teacher", {
        teacher_id,
      });
      if (response.status) {
        const data = response.result[0];
        setFormData({
          emp_no: data.emp_no || "",
          full_name: data.full_name || "",
          education: data.education || "",
          designation: data.designation || "",
          department: data.department || "",
          address_line_1: data.address_line_1 || "",
          address_line_2: data.address_line_2 || "",
          city: data.city || "",
          state: data.state || "",
          postal_code: data.postal_code || "",
          date_of_birth: data?.date_of_birth
            ? data.date_of_birth.slice(0, 10)
            : "",
          blood_group: data.blood_group || "",
          primary_contact: data.primary_contact || "",
          alternative_contact: data.alternative_contact || "",
          emergency_contact_name: data.emergency_contact_name || "",
          emergency_relationship: data.emergency_relationship || "",
          photo_url: data.photo_url || "",
          rfid_tag_number: data.rfid_tag_number || "",
          standard_id: data.standard_id,
          section_id: data.section_id,
        });
        setPreview(data?.photo_url);
      } else {
        toast.error(response.message);
      }
    } catch (err) {
      console.error("Error fetching teacher:", err);
      toast.error("Failed to fetch teacher details");
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Required fields validation
    const requiredFields = [
      "emp_no",
      "full_name",
      "rfid_tag_number",
      "primary_contact",
      // "date_of_birth",
    ];
    for (let field of requiredFields) {
      if (!formData[field])
        return toast.error(`⚠️ Please fill ${field.replace("_", " ")}`);
    }

    const payload = { ...formData };
    if (teacherDetail?.teacher_id)
      payload.teacher_id = teacherDetail.teacher_id;

    try {
      const endpoint = teacherDetail?.teacher_id
        ? "/api/teacher/update-teacher"
        : "/api/teacher/create-teacher";

      const response = await post(endpoint, payload, { headers: { token } });

      if (response.status) {
        toast.success(response.message);
        onSave();
        onClose();
        resetForm();
      } else {
        toast.error(response.message || "Failed to save teacher");
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Something went wrong");
    }
  };

  if (!isOpen) return null;

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Staff" : "Add New Staff"}
      width="w-5/6 ">
      {/* Form */}
      <form onSubmit={handleSubmit} className=" space-y-4" noValidate>
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 max-h-[clamp(60vh,100dvh-18rem,100vh)] md:h-full overflow-y-auto ">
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
          <div className=" grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 px-4 mb-3">
            {" "}
            <div className="space-y-6 col-span-full pb-4">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-blue-500 pl-3">
                Basic Information
              </h3>
            </div>
            <FormField label="Full Name *" id="full_name">
              <TextInput
                id="full_name"
                name="full_name"
                value={formData.full_name}
                placeholder={"Enter Staff Full Name"}
                onChange={(e) => handleChange("full_name", e.target.value)}
                required
              />
            </FormField>
            <FormField label="Employee No *" id="emp_no">
              <TextInput
                id="emp_no"
                name="emp_no"
                value={formData.emp_no}
                placeholder={"Enter Staff Employee No"}
                onChange={(e) => handleChange("emp_no", e.target.value)}
                required
              />
            </FormField>
            <FormField id={"date_of_birth"} label="Date of Birth *">
              <DateInput
                id="date_of_birth"
                name="date_of_birth"
                type="date"
                value={formData.date_of_birth || ""}
                onChange={(e) => handleChange("date_of_birth", e.target.value)}
                max={new Date().toISOString().split("T")[0]}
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
            <FormField label="Education *" id="education">
              <TextInput
                id="education"
                name="education"
                placeholder={"Enter Staff Education"}
                value={formData.education}
                onChange={(e) => handleChange("education", e.target.value)}
              />
            </FormField>
            <FormField label="Designation *" id="designation">
              {/* <TextInput
                id="designation"
                placeholder={"Enter Staff Designation"}
                name="designation"
                value={formData.designation}
                onChange={(e) => handleChange("designation", e.target.value)}
              /> */}

              <SelectInput
                name="designation"
                id="designation"
                value={formData.designation || ""}
                onChange={(e) => handleChange("designation", e.target.value)}
                options={[
                  {
                    label: "Select Designation",
                    value: "",
                    disabled: true,
                  },
                  ...designation.map((x) => ({
                    label: x.designation_name,
                    value: x.designation_name,
                  })),
                ]}
              />
            </FormField>
            <FormField label="Department *" id="department">
              {/* <TextInput
                id="department"
                name="department"
                placeholder={"Enter Staff Department"}
                value={formData.department}
                onChange={(e) => handleChange("department", e.target.value)}
              /> */}
              <SelectInput
                name="department"
                id="department"
                value={formData.department || ""}
                onChange={(e) => handleChange("department", e.target.value)}
                options={[
                  { label: "Select Department", value: "", disabled: true },
                  ...department.map((x) => ({
                    label: x.department_name,
                    value: x.department_name,
                  })),
                ]}
              />
            </FormField>
            <FormField label="Photo URL *" id="photo_url">
              <TextInput
                id="photo_url"
                name="photo_url"
                placeholder={"Enter Staff Photo URL"}
                value={formData.photo_url}
                onChange={(e) => handleChange("photo_url", e.target.value)}
              />
            </FormField>
            <FormField label="RFID Tag *" id="rfid_tag_number">
              <TextInput
                placeholder={"Enter Staff RFID tag Number"}
                id="rfid_tag_number"
                name="rfid_tag_number"
                value={formData.rfid_tag_number}
                onChange={(e) =>
                  handleChange("rfid_tag_number", e.target.value)
                }
                required
              />
            </FormField>
            <div className="space-y-6 col-span-full mt-6 pb-2">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-green-500 pl-3">
                Contact Details
              </h3>
            </div>
            <FormField
              label="Address Line 1 *"
              id="address_line_1"
              className="md:col-span-2">
              <TextInput
                id="address_line_1"
                placeholder={"Enter Address 1"}
                name="address_line_1"
                value={formData.address_line_1}
                onChange={(e) => handleChange("address_line_1", e.target.value)}
              />
            </FormField>
            <FormField
              label="Address Line 2 *"
              id="address_line_2"
              className="md:col-span-2">
              <TextInput
                id="address_line_2"
                name="address_line_2"
                placeholder={"Enter Address 2"}
                value={formData.address_line_2}
                onChange={(e) => handleChange("address_line_2", e.target.value)}
              />
            </FormField>
            <FormField label="City *" id="city">
              <TextInput
                id="city"
                name="city"
                placeholder={"Enter City"}
                value={formData.city}
                onChange={(e) => handleChange("city", e.target.value)}
              />
            </FormField>
            <div>
              <label id="state" className="block text-sm font-medium">
                State *
              </label>
              <Select
                options={states}
                value={states.find((s) => s.value === formData.state) || null}
                onChange={(selected) => handleChange("state", selected.value)}
                placeholder="Search State"
                styles={customStyles}
                className="mt-1"
                id="state"
                name="state"
              />
            </div>
            <FormField label="Postal Code *" id="postal_code">
              <TextInput
                id="postal_code"
                name="postal_code"
                placeholder={"Enter Postal Code"}
                value={formData.postal_code}
                onChange={(e) => handleChange("postal_code", e.target.value)}
              />
            </FormField>
            <FormField label="Primary Contact Number*" id="primary_contact">
              <TextInput
                id="primary_contact"
                name="primary_contact"
                value={formData.primary_contact}
                placeholder={"Enter Primary Contact Number"}
                onChange={(e) =>
                  handleChange("primary_contact", e.target.value)
                }
                required
              />
            </FormField>
            <FormField
              label="Alternative Contact Number *"
              id="alternative_contact">
              <TextInput
                id="alternative_contact"
                name="alternative_contact"
                placeholder={"Enter Alternative Contact Number"}
                value={formData.alternative_contact}
                onChange={(e) =>
                  handleChange("alternative_contact", e.target.value)
                }
              />
            </FormField>
            <div className="space-y-6 col-span-full mt-6  pb-2">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-amber-500  pl-3">
                Emergency Contact
              </h3>
            </div>
            <FormField
              label="Emergency Contact Name *"
              id="emergency_contact_name">
              <TextInput
                id="emergency_contact_name"
                name="emergency_contact_name"
                value={formData.emergency_contact_name}
                placeholder={"Enter Emergency Contact Name"}
                onChange={(e) =>
                  handleChange("emergency_contact_name", e.target.value)
                }
              />
            </FormField>
            <FormField
              label="Emergency Contact Relationship *"
              id="emergency_relationship">
              <TextInput
                id="emergency_relationship"
                placeholder={"Enter Emergency Contact Relationship"}
                name="emergency_relationship"
                value={formData.emergency_relationship}
                onChange={(e) =>
                  handleChange("emergency_relationship", e.target.value)
                }
              />
            </FormField>
          </div>
        </div>
        <div className=" flex justify-end gap-3">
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
            bgColor=" bg-primary hover:bg-blue-700"
            className="w-24">
            Save
          </Button>
        </div>
      </form>
    </ModalWrapper>
  );
}
