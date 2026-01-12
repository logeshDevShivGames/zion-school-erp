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
  { value: "super admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "moderator", label: "Moderator" },
];

export default function AddUser({ isOpen, userDetail, onClose, onSave }) {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone_number: "",
    password: "",
    conform_password: "",
    role: "",
  });
  const router = useRouter();
  const token = useSelector((state) => state.common.token);
  const isEditing = Boolean(userDetail?.user_id);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      username: "",
      email: "",
      phone_number: "",
      password: "",
      conform_password: "",
      role: "",
    });
  };

  useEffect(() => {
    if (userDetail?.user_id) {
      getUserDetails(userDetail?.user_id);
    }
  }, [userDetail]);

  async function getUserDetails(data) {
    try {
      const response = await post("api/user/read-single-user", {
        user_id: data,
      });
      if (response.status) {
        const responseData = response?.result[0];

        setFormData({
          username: responseData?.username,
          email: responseData?.email,
          phone_number: responseData?.phone_number,
          password: responseData?.password,
          conform_password: responseData?.conform_password,
          role: responseData?.role,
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
    const { username, email, phone_number, role } = formData;

    if (!username || !email || !phone_number || !role) {
      toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/user/update-user", {
        username: username,
        email: email,
        phone_number: phone_number,
        user_id: userDetail?.user_id,
        role: role,
      });

      console.log(response);

      const { status, message } = response;
      // const { token: otp, ...user } = loginData;
      // console.log(status, token)
      if (status && message) {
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
    const { username, email, phone_number, password, conform_password, role } =
      formData;

    if (
      !username ||
      !email ||
      !phone_number ||
      !password ||
      !conform_password ||
      !role
    ) {
      toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post(
        "/api/user/create-user",
        {
          username: username,
          email: email,
          phone_number: phone_number,
          password: password,
          conform_password: conform_password,
          role: role,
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
    userDetail?.user_id ? handleEditSave() : handleSave();
  };

  if (!isOpen) return null;

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit User" : "Add New User"}
      width="w-3/4 sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3">
      <div>
        {/* Form */}
        <form onSubmit={(e) => handleSubmit(e)} className=" space-y-4">
          <div className=" grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4">
            <div className="space-y-6 col-span-full">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-blue-500 pl-3">
                Basic Information
              </h3>
            </div>
            <FormField id={"username"} label="User name *">
              <TextInput
                id="username"
                placeholder="Enter User Name"
                value={formData.username || ""}
                onChange={(e) => handleChange("username", e.target.value)}
                required
              />
            </FormField>

            <FormField id={"email"} label="Email *">
              <TextInput
                id="email"
                placeholder="Enter User email"
                value={formData.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                required
              />
            </FormField>

            <FormField id={"phone_number"} label="Phone number *">
              <TextInput
                id="phone_number"
                placeholder="Enter User email"
                value={formData.phone_number || ""}
                maxLength={10}
                onChange={(e) => {
                  const numericValue = e.target.value.replace(/\D/g, "");
                  handleChange("phone_number", numericValue);
                }}
                required
              />
            </FormField>

            {!userDetail?.user_id && (
              <>
                <FormField id={"password"} label="Password *">
                  <TextInput
                    id="password"
                    type="password"
                    placeholder="Enter User password"
                    value={formData.password || ""}
                    onChange={(e) => handleChange("password", e.target.value)}
                    required
                  />
                </FormField>

                <FormField id={"conform_password"} label="Confirm Password *">
                  <TextInput
                    id="conform_password"
                    type="password"
                    placeholder="Enter User Confirm Password"
                    value={formData.conform_password || ""}
                    onChange={(e) =>
                      handleChange("conform_password", e.target.value)
                    }
                    required
                  />
                </FormField>
              </>
            )}

            <FormField id={"role"} label="Role *">
              <SelectInput
                name="role"
                id="role"
                value={formData.role || ""}
                onChange={(e) => handleChange("role", e.target.value)}
                options={[
                  { label: "Select role type", value: "", disabled: true },
                  ...roles.map((x) => ({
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
      </div>
    </ModalWrapper>
  );
}
