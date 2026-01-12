"use client";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useEffect, useState } from "react";
import { PiStudentFill } from "react-icons/pi";
import { PiNoteFill } from "react-icons/pi";
import { FaBus } from "react-icons/fa6";
import { IoPersonAdd } from "react-icons/io5";
import { FaChalkboardTeacher } from "react-icons/fa";
import { FaDownload } from "react-icons/fa6";
import { GrNotes } from "react-icons/gr";
import { IoSettings } from "react-icons/io5";
import { ExternalLink, Droplets, Bus } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import AddTeacherModal from "@/widgets/AddTeacherModal";
import AddStudentModal from "@/widgets/AddStudentModal";
import { post } from "@/lib/apiClient";
import { useDispatch } from "react-redux";
import {
  setIsLoader,
  setSections,
  setStandards,
  setTransportDriverMode,
  setTransportId,
  setTransportMode,
  setWaterLimitId,
} from "@/redux/slice";
import { useRouter } from "next/navigation";
import { MdDriveFileMoveRtl } from "react-icons/md";
import AddDriver from "@/widgets/AddDriver";
import { CalendarDays, Bell } from "lucide-react";
import NotificationCalendar from "@/components/NotificationCalendar";
import { FaPersonMilitaryPointing } from "react-icons/fa6";

const dailyData = [
  { name: "Mon", attendance: 40 },
  { name: "Tue", attendance: 60 },
  { name: "Wed", attendance: 55 },
  { name: "Thu", attendance: 70 },
  { name: "Fri", attendance: 65 },
  { name: "Sat", attendance: 50 },
  { name: "Sun", attendance: 30 },
];

const weeklyData = [
  { name: "Week 1", attendance: 320 },
  { name: "Week 2", attendance: 280 },
  { name: "Week 3", attendance: 350 },
  { name: "Week 4", attendance: 300 },
];

const monthlyData = [
  { name: "Jan", attendance: 400 },
  { name: "Feb", attendance: 1350 },
  { name: "Mar", attendance: 1400 },
  { name: "Apr", attendance: 1100 },
  { name: "May", attendance: 1600 },
  { name: "Jun", attendance: 600 },
];

const recentAlertsData = [
  {
    title: "Bus #1 Delayed",
    subtitle: "Route 5 - 30 min late",
    hrs: "2 hours ago",
  },
  {
    title: "Bus #7 Delayed",
    subtitle: "Route 3 - 15 min late",
    hrs: "1 hours ago",
  },
  {
    title: "Bus #10 Delayed",
    subtitle: "Route 1 - 2 min late",
    hrs: "1 hours ago",
  },
];

const quickActionsData = [
  {
    title: "Add Student",
    icon: <IoPersonAdd color="white" size={30} />,
    bg: "bg-[#1e40af]",
  },
  {
    title: "Add Teacher",
    icon: <FaChalkboardTeacher color="white" size={30} />,
    bg: "bg-[#059669]",
  },
  {
    title: "Add Driver",
    icon: <FaPersonMilitaryPointing color="white" size={30} />,
    bg: "bg-[#f59e0b]",
  },
  {
    title: "Export Data",
    icon: <FaDownload color="white" size={30} />,
    bg: "bg-[#6b7280]",
  },
  {
    title: "Generate Report",
    icon: <GrNotes color="white" size={30} />,
    bg: "bg-[#4f46e5]",
  },
  {
    title: "Settings",
    icon: <IoSettings color="white" size={30} />,
    bg: "bg-[#0d9488]",
  },
];

const Page = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("Daily");
  const [isTeacherModal, setIsTeacherModal] = useState(false);
  const [isStudentModal, setIsStudentModal] = useState(false);
  const [statsData, setStatsData] = useState(false);
  const [transportNotification, setTransportNotification] = useState([]);
  const router = useRouter();
  const [isDriverModal, setIsDriverModal] = useState(false);

  const getData = () => {
    if (activeTab === "Daily") return dailyData;
    if (activeTab === "Weekly") return weeklyData;
    return monthlyData;
  };

  useEffect(() => {
    getOverViewData();
    // getStudentSection();
    // getStudentStandard();
    // getTransportModeId();
    // getTransportDriverModeId();
    // getTransport();
    // getWaterLimit();
    getTransportNotification();
  }, []);

  async function getTransportNotification() {
    dispatch(setIsLoader(true));
    try {
      const response = await post(
        "/api/transport/read-transport-notifications",
        { deviceId: "bus-tracker-084430B7B3F8" }
      );
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.notifications;
        setTransportNotification(result);
        // console.log(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  async function getStudentStandard() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/student/read-standard");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        dispatch(setStandards(result));
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }
  async function getTransportModeId() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/transport/read-all-transport-type");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        console.log(result);
        dispatch(setTransportMode(result));
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }
  async function getTransportDriverModeId() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/transport/read-all-transport-mode");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        console.log(result);
        dispatch(setTransportDriverMode(result));
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }
  async function getOverViewData() {
    dispatch(setIsLoader(true));

    try {
      const response = await post("/api/dashboard/read-dashboard-details");
      dispatch(setIsLoader(false));

      if (response.status) {
        const data = response.result[0];

        const structuredData = [
          {
            title: "Total Students",
            value: data.student_count,
            change: "+2.5% this year",
            icon: <PiStudentFill size={25} color="text-selected" />,
            iconColor: "text-selected",
            iconBg: "bg-[rgba(219,234,254)]",
          },
          {
            title: "Staffs",
            value: data.teacher_count,
            change: "+3 new this year",
            icon: <FaChalkboardTeacher size={25} color="rgba(5,150,105)" />,
            iconColor: "text-[rgba(5,150,105)]",
            iconBg: "bg-[rgba(220,252,231)]",
          },
          {
            title: "Today's Attendance",
            value: data.attendance_percentage + "%",
            change: "Above average",
            icon: <PiNoteFill size={25} color="rgba(5,150,105)" />,
            iconColor: "text-[rgba(5,150,105)]",
            iconBg: "bg-[rgba(220,252,231)]",
          },
          {
            title: "Active Buses",
            value: data.transport_count,
            change: "2 delayed",
            icon: <FaBus size={25} color="rgba(234,88,12)" />,
            iconColor: "text-[rgba(234,88,12)]",
            iconBg: "bg-[rgba(255,237,213)]",
          },
        ];

        setStatsData(structuredData);
      } else {
        throw new Error("Login response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching transport:", err);
    }
  }
  async function getStudentSection() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/student/read-section");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        dispatch(setSections(result));
        // setSections(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }
  async function getTransport() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("api/transport/read-all-transport");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        const ids = result.map((item) => item.transport_id);

        dispatch(setTransportId(ids));
      } else {
        throw new Error("Transport response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching transport:", err);
    }
  }
  async function getWaterLimit() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/watertank/read-all-water-limit");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        const ids = result.map((item) => item.water_limit_id);

        dispatch(setWaterLimitId(ids));
      } else {
        throw new Error("waterLimit response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching water:", err);
    }
  }

  const actions = {
    "Add Student": () => setIsStudentModal(true),
    "Add Teacher": () => setIsTeacherModal(true),
    "Add Driver": () => setIsDriverModal(true),
    Settings: () => router.push("/dashboard/settings"),
    "Generate Report": () => router.push("/dashboard/reports"),
    "Send Alert": () => router.push("/dashboard/notifications"),
  };

  function timeAgo(input) {
    const date = new Date(input);
    const now = new Date();

    // compare in UTC
    const diffMs = now.getTime() - date.getTime();

    const totalSeconds = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    let result = [];
    if (hours > 0) result.push(`${hours} ${hours === 1 ? "hr" : "hrs"}`);
    if (minutes > 0)
      result.push(`${minutes} ${minutes === 1 ? "min" : "mints"}`);
    if (seconds > 0) result.push(`${seconds} ${seconds === 1 ? "sec" : "sec"}`);

    return result.length > 0 ? result.join(" ") + " ago" : "just now";
  }
  return (
    <div className="flex w-full h-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
      {/* Status cards*/}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        {statsData &&
          statsData.map((stat, index) => (
            <StatsCard
              key={index}
              title={stat.title}
              value={stat.value}
              change={stat.change}
              icon={stat.icon}
              iconColor={stat.iconColor}
              iconBg={stat.iconBg}
            />
          ))}
      </div>

      {/* Quick actions*/}
      <div className="space-y-3 bg-white p-4 rounded-lg shadow-sm mt-6">
        <h3 className="text-lg font-semibold text-gray-800">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4  lg:grid-cols-[repeat(auto-fill,_minmax(200px,_1fr))] justify-around flex-wrap gap-2">
          {quickActionsData.map((item) => {
            const handleClick = () => {
              const action = actions[item.title];
              if (action) action();
            };
            return (
              <div
                key={item.title}
                onClick={handleClick}
                className={`${item.bg} px-10 py-5 rounded-lg flex flex-col items-center gap-3 flex-wrap min-w-[13%] hover:shadow-lg transition-shadow cursor-pointer`}>
                {item.icon}
                <label className="text-white text-center text-sm cursor-pointer">
                  {item.title}
                </label>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-6 bg-gray-50 ">
        <div className="mx-auto">
          {/* Header Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Attendance Trends */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6">
              <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">
                  Attendance Trends
                </h2>
                <div className="flex bg-gray-100 rounded-lg p-1">
                  {["Daily", "Weekly", "Monthly"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`cursor-pointer px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === tab
                          ? "bg-selected text-white"
                          : "text-gray-600 hover:text-gray-800"
                      }`}>
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={getData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      dataKey="attendance"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Alerts */}
            <div className="bg-white rounded-lg shadow-sm p-6 flex flex-col justify-around h-[33rem] ">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">
                  Recent Alerts
                </h2>
              </div>

              <div className="space-y-4 overflow-y-auto flex-1 ">
                {transportNotification.map((item) => {
                  // Determine container styles based on notification_type
                  let containerClasses = "border-l-4 p-4 rounded-lg ";

                  if (item.notification_type?.toLowerCase() === "departure") {
                    containerClasses +=
                      "border-orange-400 bg-orange-50 text-orange-800";
                  } else if (
                    item.notification_type?.toLowerCase() === "arrival" ||
                    item.notification_type?.toLowerCase() === "moving"
                  ) {
                    containerClasses +=
                      "border-green-400 bg-green-50 text-green-800";
                  } else {
                    containerClasses += "border-red-500 bg-red-50 text-red-800";
                  }

                  return (
                    <div className={containerClasses} key={item.id}>
                      <div className="flex justify-between items-start">
                        <div className="w-full">
                          <div className="font-medium flex items-center gap-2 justify-between">
                            <span>
                              {item.bus_name} {`(${item?.device_id})`}
                            </span>
                            <ExternalLink className="w-4 h-4" />
                          </div>
                          <p className="text-sm mt-1">
                            {item.notification_type
                              ?.split("_")
                              .map(
                                (w) => w.charAt(0).toUpperCase() + w.slice(1)
                              )
                              .join(" ")}
                          </p>
                          <div className="flex justify-between">
                            <p className="text-xs mt-1">
                              {item?.timestamp &&
                                new Date(item.timestamp).toLocaleTimeString(
                                  "en-GB",
                                  {
                                    hour12: true,
                                  }
                                )}
                            </p>
                            <p className="text-xs mt-1">
                              {timeAgo(item?.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {transportNotification.length === 0 && (
                  <div className="flex h-full justify-center items-center text-gray-500">
                    No data available
                  </div>
                )}
              </div>

              {transportNotification.length != 0 && (
                <div className="mt-2 pt-4 border-t border-gray-200 flex items-center justify-center">
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    View All Alerts
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
            <div className="col-span-1 sm:col-span-4  lg:col-span-4 xl:col-span-2 ">
              <NotificationCalendar />
            </div>
          </div> */}

          {/* Bottom Section */}
          {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-semibold text-gray-800">
                    Water Management
                  </h2>
                </div>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  View Details
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">2,450L</div>
                  <div className="text-sm text-blue-700">Todays Usage</div>
                </div>
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">2</div>
                  <div className="text-sm text-red-700">Tanks Low</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <div className="text-2xl font-bold text-gray-600">-</div>
                  <div className="text-sm text-gray-700">-</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">
                    Tank A - Main Entry
                  </span>
                  <span className="text-sm font-bold text-red-600">15%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-red-500 h-2 rounded-full"
                    style={{ width: "15%" }}></div>
                </div>

                <div className="flex justify-between items-center mt-4">
                  <span className="text-sm font-medium text-gray-700">
                    Tank B - Cafeteria
                  </span>
                  <span className="text-sm font-bold text-yellow-600">35%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-yellow-500 h-2 rounded-full"
                    style={{ width: "35%" }}></div>
                </div>

                <div className="flex justify-between items-center mt-4">
                  <span className="text-sm font-medium text-gray-700">
                    Tank C - Sports
                  </span>
                  <span className="text-sm font-bold text-green-600">78%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: "78%" }}></div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <Bus className="w-5 h-5 text-orange-600" />
                  <h2 className="text-xl font-semibold text-gray-800">
                    Transport Status
                  </h2>
                </div>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  Live Map
                </button>
              </div>

              <div className="grid grid-cols-4 gap-3 mb-6">
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-green-600">10</div>
                  <div className="text-xs text-green-700">On Time</div>
                </div>
                <div className="bg-yellow-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-yellow-600">2</div>
                  <div className="text-xs text-yellow-700">Delayed</div>
                </div>
                <div className="bg-red-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-red-600">1</div>
                  <div className="text-xs text-red-700">Maintenance</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-gray-600">-</div>
                  <div className="text-xs text-gray-700">-</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                  <div>
                    <div className="font-medium text-gray-800">
                      Bus #7 - Route 3
                    </div>
                    <div className="text-sm text-gray-600">
                      Delayed 15 minutes
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-yellow-200 text-yellow-800 text-xs font-medium rounded-full">
                    Delayed
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg border-l-4 border-red-500">
                  <div>
                    <div className="font-medium text-gray-800">
                      Bus #12 - Route 5
                    </div>
                    <div className="text-sm text-gray-600">
                      Under maintenance
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-red-200 text-red-800 text-xs font-medium rounded-full">
                    Maintenance
                  </span>
                </div>
              </div>
            </div>
          </div> */}
        </div>
      </div>

      {isTeacherModal && (
        <AddTeacherModal
          isOpen={isTeacherModal}
          onClose={() => setIsTeacherModal(false)}
          onSave={() => router.push("/dashboard/teachers")}
        />
      )}

      {isStudentModal && (
        <AddStudentModal
          isOpen={isStudentModal}
          onClose={() => setIsStudentModal(false)}
          onSave={() => router.push("/dashboard/students")}
        />
      )}

      {isDriverModal && (
        <AddDriver
          isOpen={isDriverModal}
          onClose={() => setIsDriverModal(false)}
          onSave={() => router.push("/dashboard/driver")}
        />
      )}
    </div>
  );
};

export default Page;
