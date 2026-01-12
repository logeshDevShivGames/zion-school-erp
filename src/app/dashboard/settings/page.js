"use client";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useEffect, useState } from "react";
import { RiListSettingsFill } from "react-icons/ri";
import { HiMiniUserGroup } from "react-icons/hi2";
import { FaDatabase } from "react-icons/fa6";
import { SiGooglecloudstorage } from "react-icons/si";
import { Building2, Settings } from "lucide-react";
import { FaWater } from "react-icons/fa";
import {
  Shield,
  Database,
  Play,
  Download,
  Brush,
  RotateCcw,
} from "lucide-react";
import { Users, Plus, Edit, Trash2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { post } from "@/lib/apiClient";
import AddWaterLimit from "@/widgets/AddWaterLimit";
import toast from "react-hot-toast";
import AddUser from "@/widgets/AddUser";
import { letterColorMap } from "@/constants/letterColorMap";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import TextArea from "@/components/ui/TextArea";
import SelectInput from "@/components/ui/SelectInput";

const Page = () => {
  const dispatch = useDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [currentSelectedWaterLimit, setCurrentSelectedWaterLimit] = useState(
    {}
  );
  const [currentSelectedUser, setCurrentSelectedUser] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [academicYearData, setAcademicYearData] = useState([]);
  const [settings, setSettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: "30 minutes",
    passwordPolicy: true,
    loginAttempts: "3 attempts",
    automaticBackup: true,
    backupFrequency: "Daily",
    retentionPeriod: "30 days",
  });

  const [waterLimit, setWaterLimit] = useState([]);
  const [users, setUsers] = useState([]);
  const [schoolInfo, setSchoolInfo] = useState([]);
  const [formData, setFormData] = useState({
    schoolName: "School name",
    address: "School address",
    phone: "School contact number",
    email: "School email",
    academicYear: "2024-2025",
    latitude: "",
    longitude: "",
    schoolStartTime: "09:00 AM",
    schoolEndTime: "05:00 PM",
    lateEntryThreshold: "09:30 AM",
    autoMarkAbsent: "10:00 AM",
    dailyLimitPerStudent: 2,
    criticalTankLevel: 20,
    id: "",
  });

  useEffect(() => {
    getUserDetails();
    getWaterLimit();
    // async function runTasks() {
    // await getSystemConfig();
    getSchoolInfo();
    getSystemConfig();
    getBackupConfig();
    getSecuritySettings();
    // }
    getAcademicYear();
    // runTasks();
  }, []);

  async function getUserDetails() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/user/read-user");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        const getInitials = (name) => {
          if (!name) return "";
          const parts = name.trim().split(" ");
          const initials = parts[0]?.[0] || "";
          const secondInitial = parts[1]?.[0] || "";
          return (initials + secondInitial).toUpperCase();
        };

        const getBgColorFromInitial = (name) => {
          const initial = name?.trim()?.charAt(0)?.toUpperCase();
          return letterColorMap[initial] || "bg-gray-500";
        };

        const enrichedPaginated = result.map((item) => ({
          ...item,
          initials: getInitials(item.username),
          bgColor: getBgColorFromInitial(item.username),
        }));
        setUsers(enrichedPaginated);
      } else {
        throw new Error("user response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching user:", err);
    }
  }

  const handleUserDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete user "${
        data?.username || data?.user_id
      }"?`
    );

    if (!confirmDelete) return;

    try {
      await getUserDelete(data?.user_id);
      await getUserDetails();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  async function getUserDelete(data) {
    try {
      const response = await post("api/user/delete-user", {
        user_id: data,
      });

      if (response.status) {
        toast.success(response?.message);
      } else {
        toast.success(response?.message);

        throw new Error("user response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching user:", err);
    }
  }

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

  async function getSchoolInfo() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/setting/school-info-read");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result[0];
        console.log(result);
        setFormData((prev) => ({
          ...prev,
          schoolName: result?.school_name,
          address: result?.address,
          phone: result?.phone,
          email: result?.email,
          academicYear: result?.academic_year,
          latitude: result?.latitude,
          longitude: result?.longitude,
          id: result?.id,
        }));
        // setSchoolInfo(result);
        // console.log(result);
        // dispatch(setSections(result));
        // setSections(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  async function getAcademicYear() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/academic/read-academicyear");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        setAcademicYearData(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  async function getSystemConfig() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/setting/system-configuration-read");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result[0];
        console.log(result);
        setFormData((prev) => ({
          ...prev,
          schoolStartTime: result?.school_start_time,
          schoolEndTime: result?.school_end_time,
          lateEntryThreshold: result?.late_entry_threshold,
          autoMarkAbsent: result?.auto_mark_absent_time,
        }));
        // setSchoolInfo(result);
        // console.log(result);
        // dispatch(setSections(result));
        // setSections(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  async function getBackupConfig() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/setting/Backup-and-maintenance-read");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result[0];
        console.log(result);
        setSettings({
          automaticBackup: result?.auto_backup_enabled,
          backupFrequency: result?.backup_frequency,
          retentionPeriod: result?.retention_period_days,
          // autoMarkAbsent: result?.auto_mark_absent_time,
        });
        // setSchoolInfo(result);
        // console.log(result);
        // dispatch(setSections(result));
        // setSections(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  async function getSecuritySettings() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/setting/security-setting-read");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result[0];
        setSettings({
          twoFactorAuth: result?.require_2fa,
          sessionTimeout: result?.session_timeout_minutes,
          passwordPolicy: result?.enforce_strong_password,
          loginAttempts: result?.max_failed_attempts,
        });
        // setSchoolInfo(result);
        // console.log(result);
        // dispatch(setSections(result));
        // setSections(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  const getRoleBadge = (role) => {
    const roleColors = {
      superadmin: "bg-red-100 text-red-800",
      admin: "bg-green-100 text-green-800",
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded ${
          roleColors[role] || "bg-gray-100 text-gray-800"
        }`}>
        {role}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded ${
          status === "active"
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-red-800"
        }`}>
        {status}
      </span>
    );
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleToggle = (setting) => {
    setSettings((prev) => ({
      ...prev,
      [setting]: !prev[setting],
    }));
  };

  const handleDropdownChange = (setting, value) => {
    setSettings((prev) => ({
      ...prev,
      [setting]: value,
    }));
  };

  const handleSaveBus = () => {
    getWaterLimit();
  };

  const handleSaveUser = () => {
    getUserDetails();
  };

  const handleEditWaterlimit = (data) => {
    setCurrentSelectedWaterLimit(data);
    setIsModalOpen(true);
  };

  const handleWaterlimitDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete watertank "${
        data?.vehicle_number || data?.teacher_id
      }"?`
    );

    if (!confirmDelete) return;
    try {
      await getWaterlimitDelete(data?.water_limit_id);
      await getWaterLimit();
    } catch (error) {
      console.error("Error deleting watertank:", error);
    }
  };

  async function getWaterlimitDelete(data) {
    try {
      const response = await post("api/watertank/delete-water-limit", {
        water_limit_id: data,
      });

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        toast.success(response?.message);
      } else {
        toast.success(response?.message);

        throw new Error("Login response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching transport:", err);
    }
  }

  const handleEditUser = (data) => {
    setCurrentSelectedUser(data);
    setIsUserOpen(true);
  };

  const handleSaveSchoolInformation = async () => {
    const {
      schoolName,
      address,
      phone,
      email,
      academicYear,
      latitude,
      longitude,
      id,
    } = formData;

    if (
      !schoolName ||
      !address ||
      !phone ||
      !email ||
      !academicYear ||
      !latitude ||
      !longitude
    ) {
      toast.error("⚠️ Please fill all required fields.");
      return false;
    }

    try {
      const response = await post("/api/setting/school-info-update", {
        school_name: schoolName,
        address,
        phone,
        email,
        academic_year: academicYear,
        latitude,
        longitude,
        id,
      });

      console.log(response);

      const { status: apiStatus, message } = response;

      if (apiStatus && message) {
        toast.success(message);
        setIsEditing(false);
      } else {
        toast.error(message);
        throw new Error(message);
      }
    } catch (err) {
      console.error("saving school information", err);
      toast.error(err?.response?.data?.message);
    }
  };
  return (
    <div className="flex w-full  flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        <StatsCard
          title={"System Status"}
          value={"Online"}
          icon={<RiListSettingsFill size={25} color="rgba(5,150,105)" />}
          iconColor={"text-[rgba(5,150,105)]"}
          iconBg={"bg-[rgba(220,252,231)]"}
          change={"All service running"}
          changeColor={"text-[rgba(5,150,105)]"}
        />
        <StatsCard
          title={"Active Users"}
          value={"47"}
          icon={<HiMiniUserGroup size={25} color="rgba(37,99,235)" />}
          iconColor="text-blue-600"
          iconBg={"bg-blue-100"}
          change={"Currently logged in"}
          changeColor={"text-blue-600"}
        />
        <StatsCard
          title={"Last Backup"}
          value={"2h ago"}
          icon={<FaDatabase size={25} color="rgba(147,51,234)" />}
          iconColor="text-[rgba(147,51,234)]"
          iconBg="bg-[rgba(243,232,255)]"
          change={"Automated backup"}
          changeColor="text-[rgba(147,51,234)]"
        />
        <StatsCard
          title={"Storage used"}
          value={"68%"}
          icon={<SiGooglecloudstorage size={25} color="rgba(234,88,12)" />}
          iconColor="text-orange-600"
          iconBg="bg-orange-100"
          change={"34GB of 50GB"}
          changeColor="text-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 bg-gray-50 ">
        {/* School Information Card */}
        <div className="flex flex-col flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-full">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                School Information
              </h2>
            </div>

            {!isEditing && (
              <Button className="px-4" onClick={() => setIsEditing(true)}>
                Change
              </Button>
            )}
          </div>

          <div className="space-y-6 grid grid-cols-2 gap-4">
            {/* School Name */}
            <FormField
              id={"name"}
              label={"School Name"}
              className={"col-span-2 mb-0"}>
              <TextInput
                id={"name"}
                value={formData.schoolName || ""}
                readOnly={!isEditing}
                onChange={(e) =>
                  handleInputChange("schoolName", e.target.value)
                }
              />
            </FormField>

            <FormField
              id={"address"}
              label={"Address"}
              className={"col-span-2 mb-0"}>
              <TextArea
                id={"address"}
                value={formData.address || ""}
                readOnly={!isEditing}
                onChange={(e) => handleInputChange("address", e.target.value)}
              />
            </FormField>

            <FormField
              id={"phone"}
              label={"Phone"}
              className={"col-span-1 mb-0"}>
              <TextInput
                id={"phone"}
                value={formData.phone || ""}
                readOnly={!isEditing}
                onChange={(e) => handleInputChange("phone", e.target.value)}
              />
            </FormField>
            <FormField
              id={"email"}
              label={"Email"}
              className={"col-span-1 mb-0"}>
              <TextInput
                id={"email"}
                value={formData.email || ""}
                readOnly={!isEditing}
                onChange={(e) => handleInputChange("email", e.target.value)}
              />
            </FormField>
            <FormField
              id={"latitude"}
              label={"Latitude"}
              className={"col-span-1 mb-0"}>
              <TextInput
                id={"latitude"}
                value={formData.latitude || ""}
                readOnly={!isEditing}
                onChange={(e) => handleInputChange("latitude", e.target.value)}
              />
            </FormField>
            <FormField
              id={"longitude"}
              label={"Longitude"}
              className={"col-span-1 mb-0"}>
              <TextInput
                id={"longitude"}
                value={formData.longitude || ""}
                readOnly={!isEditing}
                onChange={(e) => handleInputChange("longitude", e.target.value)}
              />
            </FormField>

            <FormField
              id={"academicYear"}
              label={"Academic Year"}
              className={"col-span-2 mb-0"}>
              <SelectInput
                name="academicYear"
                id="academicYear"
                value={formData.academicYear || ""}
                disabled={!isEditing}
                onChange={(e) =>
                  handleFilterChange("academicYear", e.target.value)
                }
                options={[
                  ...academicYearData.map((x) => ({
                    label: x.display_name,
                    value: x.academic_year_id,
                  })),
                ]}
              />
            </FormField>
          </div>
          {isEditing && (
            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                onClick={() => setIsEditing(false)}
                className="border border-gray-300 text-gray-600 hover:bg-gray-100 w-24"
                bgColor="bg-white text-black"
                textColor="text-gray-600">
                Cancel
              </Button>
              <Button
                type="submit"
                onClick={handleSaveSchoolInformation}
                className="w-24">
                Save
              </Button>
            </div>
          )}
        </div>
        <div className="flex flex-col bg-gray-50 h-full">
          <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <Settings className="w-5 h-5 text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">
                School Configuration
              </h2>
            </div>

            <div className="space-y-6">
              {/* Time Settings */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">
                  Time Settings
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      School Start Time
                    </label>
                    <input
                      type="text"
                      value={formData.schoolStartTime || ""}
                      onChange={(e) =>
                        handleInputChange("schoolStartTime", e.target.value)
                      }
                      className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      School End Time
                    </label>
                    <input
                      type="text"
                      value={formData.schoolEndTime || ""}
                      onChange={(e) =>
                        handleInputChange("schoolEndTime", e.target.value)
                      }
                      className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Attendance Settings */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">
                  Attendance Settings
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Late Entry Threshold
                    </span>
                    <input
                      type="text"
                      value={formData.lateEntryThreshold || ""}
                      onChange={(e) =>
                        handleInputChange("lateEntryThreshold", e.target.value)
                      }
                      className="w-24 px-2 py-1 text-sm bg-gray-100 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      Auto-mark absent after
                    </span>
                    <select
                      value={formData.autoMarkAbsent || ""}
                      onChange={(e) =>
                        handleInputChange("autoMarkAbsent", e.target.value)
                      }
                      className="px-3 py-1 text-sm bg-gray-100 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 pr-8">
                      <option value="10:00:00">10:00 AM</option>
                      <option value="10:30:00">10:30 AM</option>
                      <option value="11:00:00">11:00 AM</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Water Management */}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <AddWaterLimit
          isOpen={isModalOpen}
          waterlimitDetail={currentSelectedWaterLimit}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelectedWaterLimit({});
          }}
          onSave={handleSaveBus}
        />
      )}

      {isUserOpen && (
        <AddUser
          isOpen={isUserOpen}
          userDetail={currentSelectedUser}
          onClose={() => {
            setIsUserOpen(false);
            setCurrentSelectedUser({});
          }}
          onSave={handleSaveUser}
        />
      )}
    </div>
  );
};

export default Page;
