"use client";

import Button from "@/components/ui/Button";
import DateInput from "@/components/ui/DateInput";
import FormField from "@/components/ui/FormField";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";
import { get, post } from "@/lib/apiClient";
import { message } from "antd";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { FiInfo } from "react-icons/fi";
import { setIsLoader } from "@/redux/slice";
import FileInput from "@/components/ui/FileInput";
import ModalWrapper from "./ModalWrapper";

export default function AddBusModal({
  isOpen,
  transportDetail,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState({
    // "transport_mode_id": 1,
    vehicle_number: "",
    driver_name: "",
    route: "",
    refference_number: "",
    status: "idle",
    rf_reader_id: null,
    photo_url: null,
    rc_date: "",
    permit_from: "",
    permit_to: "",
    fitness_from: "",
    fitness_to: "",
    insurance_from: "",
    insurance_to: "",
    tax_from: "",
    tax_to: "",
    pollution_from: "",
    pollution_to: "",
    // "transport_id": 106
  });
  const dispatch = useDispatch();
  const router = useRouter();
  const token = useSelector((state) => state.common.token);
  const transport_driver_mode_id = useSelector(
    (state) => state.common.transportDriverMode
  );
  const [RfReaderIdData, setRfReaderIdData] = useState([]);
  const isEditing = Boolean(transportDetail?.transport_id);

  useEffect(() => {
    console.log("vehicle list");
    getVehicles();
  }, []);

  async function getVehicles() {
    dispatch(setIsLoader(true));
    console.log("vehicle list");

    try {
      const response = await get("/api/iot/devices/vehicle");
      dispatch(setIsLoader(false));

      if (response.status) {
        console.log("full list", response.result);
        setRfReaderIdData(response.result);
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Error fetching devices:", err);
    }
  }

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (field, e) => {
    console.log("ddsdfsf", e);
    const selectedFiles = Array.from(e.target.files);
    setFormData((prev) => ({ ...prev, [field]: selectedFiles }));

    console.log("Selected files:", selectedFiles);
  };
  const resetForm = () => {
    setFormData({
      busNumber: "",
      route: "",
      driver: "",
      capacity: "",
      transportType: "",
      refference_number: "",
    });
  };

  useEffect(() => {
    if (transportDetail?.transport_id) {
      getTransportDetails(transportDetail?.transport_id);
    }
  }, [transportDetail]);

  async function getTransportDetails(data) {
    try {
      const response = await post("api/transport/read-single-transport", {
        transport_id: data,
      });
      if (response.status) {
        const responseData = response?.result[0];

        setFormData({
          busNumber: responseData?.vehicle_number,
          route: responseData?.route,
          driver: responseData?.driver_name,
          capacity: responseData?.driver_name,
          transportType: responseData?.transport_mode_id,
          refference_number: responseData?.refference_number,
          status: responseData?.status,
          rf_reader_id: responseData?.rf_reader_id,
          photo_url: responseData?.photo_url,
          rc_date: responseData?.rc_date,
          permit_from: responseData?.permit_from,
          permit_to: responseData?.permit_to,
          fitness_from: responseData?.fitness_from,
          fitness_to: responseData?.fitness_to,
          insurance_from: responseData?.insurance_from,
          insurance_to: responseData?.insurance_to,
          tax_from: responseData?.tax_from,
          tax_to: responseData?.tax_to,
          pollution_from: responseData?.pollution_from,
          pollution_to: responseData?.pollution_to,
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
    const {
      busNumber,
      route,
      transportType,
      driver,
      refference_number,
      status,
      rf_reader_id,
      photo_url,
      rc_date,
      permit_from,
      permit_to,
      fitness_from,
      fitness_to,
      insurance_from,
      insurance_to,
      tax_from,
      tax_to,
      pollution_from,
      pollution_to,
    } = formData;

    if (!busNumber || !route || !transportType) {
      toast.error("⚠️ Please fill all required fields.");
    }

    try {
      const response = await post("/api/transport/update-transport", {
        transport_mode_id: transportType,
        vehicle_number: busNumber,
        driver_name: driver,
        route: route,
        transport_id: transportDetail?.transport_id,
        refference_number: refference_number,
        status: status,
        rf_reader_id: rf_reader_id,
        photo_url: photo_url,
        rc_date: rc_date,
        permit_from: permit_from,
        permit_to: permit_to,
        fitness_from: fitness_from,
        fitness_to: fitness_to,
        insurance_from: insurance_from,
        insurance_to: insurance_to,
        tax_from: tax_from,
        tax_to: tax_to,
        pollution_from: pollution_from,
        pollution_to: pollution_to,
      });

      console.log(response);

      const { status: responseStatus, message } = response;
      // const { token: otp, ...user } = loginData;
      // console.log(status, token)
      if (responseStatus && message) {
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
    const {
      busNumber,
      route,
      transportType,
      driver,
      refference_number,
      status,
      rf_reader_id,
      photo_url,
      rc_date,
      permit_from,
      permit_to,
      fitness_from,
      fitness_to,
      insurance_from,
      insurance_to,
      tax_from,
      tax_to,
      pollution_from,
      pollution_to,
    } = formData;

    if (
      !busNumber ||
      !route ||
      !transportType ||
      !driver ||
      !refference_number
    ) {
      return alert("⚠️ Please fill all required fields.");
    }
    console.log("formdata", formData);
    try {
      const response = await post(
        "/api/transport/create-transport",
        {
          transport_mode_id: transportType,
          vehicle_number: busNumber,
          driver_name: driver,
          route: route,
          refference_number: refference_number,
          status: status,
          rf_reader_id: rf_reader_id,
          photo_url: photo_url,
          rc_date: rc_date,
          permit_from: permit_from,
          permit_to: permit_to,
          fitness_from: fitness_from,
          fitness_to: fitness_to,
          insurance_from: insurance_from,
          insurance_to: insurance_to,
          tax_from: tax_from,
          tax_to: tax_to,
          pollution_from: pollution_from,
          pollution_to: pollution_to,
        },
        {
          headers: {
            token: token,
          },
        }
      );

      console.log(response);

      const { status: responseStatus, message } = response;
      // const { token: otp, ...user } = loginData;
      // console.log(status, token)
      if (responseStatus && message) {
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
    transportDetail?.transport_id ? handleEditSave() : handleSave();
  };

  if (!isOpen) return null;

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Transport" : "Add New Transport"}
      width="w-5/6 md:w-4/6 ">
      {/* Form */}
      <form onSubmit={(e) => handleSubmit(e)} noValidate>
        <div className="max-h-[calc(100dvh-15rem)] overflow-y-auto px-4">
          <div className=" grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4">
            <div className="space-y-6 col-span-full  pb-2">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-blue-500 pl-3">
                Basic Information
              </h3>
            </div>
            <FormField id={"busNumber"} label="Bus Number *">
              <TextInput
                id="busNumber"
                placeholder="e.g. TN14AD1234"
                value={formData.busNumber || ""}
                onChange={(e) => handleChange("busNumber", e.target.value)}
                required
              />
            </FormField>

            <FormField id={"route"} label="Route *">
              <TextInput
                id="route"
                placeholder="e.g. chennai"
                value={formData.route || ""}
                onChange={(e) => handleChange("route", e.target.value)}
                required
              />
            </FormField>

            <FormField id={"driver"} label="Driver *">
              <TextInput
                id="driver"
                placeholder="Enter Driver Name"
                value={formData.driver || ""}
                onChange={(e) => handleChange("driver", e.target.value)}
                required
              />
            </FormField>

            <FormField id={"transportType"} label="Transport Type *">
              <SelectInput
                name="transportType"
                id="transportType"
                value={formData.transportType || ""}
                onChange={(e) => handleChange("transportType", e.target.value)}
                options={[
                  {
                    label: "Select transport type",
                    value: "",
                    disabled: true,
                  },
                  ...(transport_driver_mode_id || []).map((x) => ({
                    label: x.mode_name,
                    value: x.transport_mode_id,
                  })),
                ]}
              />
            </FormField>

            <div className="space-y-6 col-span-full mt-4  pb-2">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-green-500 pl-3">
                Additional Details
              </h3>
            </div>

            <FormField
              id={"refference_number"}
              label="Referrence Van/Bus Number*">
              <TextInput
                id="refference_number"
                placeholder="Enter Van/Bus Referrence Number"
                value={formData.refference_number || ""}
                onChange={(e) =>
                  handleChange("refference_number", e.target.value)
                }
                required
              />
            </FormField>

            <FormField id={"status"} label="Status">
              <SelectInput
                name="status"
                id="status"
                value={formData.status || ""}
                onChange={(e) => handleChange("status", e.target.value)}
                options={[
                  { label: "Select status", value: "", disabled: true },
                  { label: "Idle", value: "idle" },
                  { label: "Running", value: "running" },
                  { label: "Maintenance", value: "maintenance" },
                  // ...(transport_driver_mode_id || []).map((x) => ({
                  //   label: x.mode_name,
                  //   value: x.transport_mode_id,
                  // })),
                ]}
              />
            </FormField>

            <FormField id={"rf_reader_id"} label="Device">
              <SelectInput
                name="rf_reader_id"
                id="rf_reader_id"
                value={formData.rf_reader_id || ""}
                onChange={(e) => handleChange("rf_reader_id", e.target.value)}
                options={[
                  { label: "Select Device", value: "", disabled: true },

                  ...(RfReaderIdData || []).map((x) => ({
                    label: x.reader_name,
                    value: x.rf_reader_id,
                  })),
                ]}
              />
            </FormField>

            {/* <FormField id={"photo_url"} label="Photo url">
                <TextInput
                  id="photo_url"
                  placeholder="Enter photo url"
                  value={formData.photo_url || ""}
                  onChange={(e) => handleChange("photo_url", e.target.value)}
                  required
                />
              </FormField> */}

            <div className="space-y-6 col-span-full mt-4  pb-2">
              <h3 className="text-lg font-semibold text-gray-700 border-l-4 border-purple-500 pl-3">
                Permits & Validity Dates
              </h3>
            </div>

            <FormField id={"permit_from"} label="Permit from">
              <DateInput
                type="date"
                value={formData.permit_from || ""}
                onChange={(e) => handleChange("permit_from", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>

            <FormField id={"permit_to"} label="Permit to">
              <DateInput
                type="date"
                value={formData.permit_to || ""}
                onChange={(e) => handleChange("permit_to", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"permit_doc"} label="Permit Document">
              <FileInput
                value={formData.permit_doc || ""}
                onChange={(e) => handleFileChange("permit_doc", e)}
                accept="image/*"
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"fitness_from"} label="Fitness from">
              <DateInput
                type="date"
                value={formData.fitness_from || ""}
                onChange={(e) => handleChange("fitness_from", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"fitness_to"} label="Fitness to">
              <DateInput
                type="date"
                value={formData.fitness_to || ""}
                onChange={(e) => handleChange("fitness_to", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"fitness_doc"} label="Fitness Document">
              <FileInput
                value={formData.fitness_doc || ""}
                onChange={(e) => handleFileChange("fitness_doc", e)}
                accept="image/*"
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"insurance_from"} label="Insurance from">
              <DateInput
                type="date"
                value={formData.insurance_from || ""}
                onChange={(e) => handleChange("insurance_from", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"insurance_to"} label="Insurance to">
              <DateInput
                type="date"
                value={formData.insurance_to || ""}
                onChange={(e) => handleChange("insurance_to", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"insurance_doc"} label="Insurance Document">
              <FileInput
                value={formData.insurance_doc || ""}
                onChange={(e) => handleFileChange("insurance_doc", e)}
                accept="image/*"
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"tax_from"} label="Tax from">
              <DateInput
                type="date"
                value={formData.tax_from || ""}
                onChange={(e) => handleChange("tax_from", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"tax_to"} label="Tax to">
              <DateInput
                type="date"
                value={formData.tax_to || ""}
                onChange={(e) => handleChange("tax_to", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"tax_doc"} label="Tax Document">
              <FileInput
                value={formData.tax_doc || ""}
                onChange={(e) => handleFileChange("tax_doc", e)}
                accept="image/*"
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"pollution_from"} label="Pollution from">
              <DateInput
                type="date"
                value={formData.pollution_from || ""}
                onChange={(e) => handleChange("pollution_from", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"pollution_to"} label="Pollution to">
              <DateInput
                type="date"
                value={formData.pollution_to || ""}
                onChange={(e) => handleChange("pollution_to", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"pollution_doc"} label="Pollution Document">
              <FileInput
                value={formData.pollution_doc || ""}
                onChange={(e) => handleFileChange("pollution_doc", e)}
                accept="image/*"
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"rc_date"} label="RC date">
              <DateInput
                type="date"
                value={formData.rc_date || ""}
                onChange={(e) => handleChange("rc_date", e.target.value)}
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <FormField id={"rc_doc"} label="RC Document">
              <FileInput
                value={formData.rc_doc || ""}
                onChange={(e) => handleFileChange("rc_doc", e)}
                accept="image/*"
                // max={new Date().toISOString().split("T")[0]}
              />
            </FormField>
            <div className="col-span-full  inline-flex items-center gap-1.5 bg-[#ebf4ff] text-[#2c5282] px-3 py-2 rounded-lg text-[13px] mb-4">
              <FiInfo className="text-[16px]" />
              <span>
                The system will automatically send renewal reminders 30 days
                before expiry dates
              </span>
            </div>
          </div>

          {/* Footer */}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            type="button"
            onClick={onClose}
            className="border border-gray-300 text-gray-600 hover:bg-gray-100 w-24"
            bgColor="bg-white text-black"
            textColor="text-gray-600">
            Cancel
          </Button>
          <Button type="submit" className="w-24">
            Save
          </Button>
        </div>
      </form>
    </ModalWrapper>
  );
}
