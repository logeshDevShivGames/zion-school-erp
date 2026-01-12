"use client";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useEffect, useState } from "react";
import { FaWater } from "react-icons/fa";
import { IoIosWater } from "react-icons/io";
import { BsGraphUp } from "react-icons/bs";
import { IoIosWarning } from "react-icons/io";
import TankCard from "@/widgets/TankCard";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { ExternalLink, Plus } from "lucide-react";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { post } from "@/lib/apiClient";
import AddWatertankModal from "@/widgets/AddWatertankModal";
import toast from "react-hot-toast";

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
  { title: "Tank A -Critical", subtitle: "15% remaining", hrs: "2 hours ago" },
  {
    title: "Bus #7 Delayed",
    subtitle: "Route 3 - 15 min late",
    hrs: "1 hours ago",
  },
  {
    title: "Water Overuse",
    subtitle: "Class 8A exceeded limit",
    hrs: "3 hours ago",
  },
];

const Page = () => {
  const [activeTab, setActiveTab] = useState("Daily");
  const [waterDetails, setWaterDetails] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSelectedWatertank, setCurrentSelectedWatertank] = useState({});

  const dispatch = useDispatch();

  const getData = () => {
    if (activeTab === "Daily") return dailyData;
    if (activeTab === "Weekly") return weeklyData;
    return monthlyData;
  };

  useEffect(() => {
    getWaterDetails();
  }, []);

  async function getWaterDetails() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/watertank/read-all-watertank");
      console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);

        setWaterDetails(result);
      } else {
        throw new Error("watertank response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching watertank:", err);
    }
  }

  const handleSaveBus = (bus) => {
    getWaterDetails();
  };

  const handleWatertankDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete water tank "${
        data?.tank_name || data?.watertank_id
      }"?`
    );

    if (!confirmDelete) return;
    try {
      await getWatertankDelete(data?.tank_id);
      await getWaterDetails();
    } catch (error) {
      console.error("Error deleting watertank:", error);
    }
  };

  async function getWatertankDelete(data) {
    try {
      const response = await post("api/watertank/delete-watertank", {
        tank_id: data,
      });

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        toast.success(response?.message);
      } else {
        toast.success(response?.message);

        throw new Error("delete response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching watertank:", err);
    }
  }

  const handleWatertankEdit = (tank) => {
    setCurrentSelectedWatertank(tank);
    setIsModalOpen(true);
  };

  const colors = [
    "blue",
    "red",
    "green",
    "yellow",
    "purple",
    "pink",
    "indigo",
    "teal",
  ];

  const getRandomColor = () => {
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <div className="flex w-full h-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        <StatsCard
          title={"Total Capacity"}
          value={"1247"}
          icon={<FaWater size={25} color="text-blue-600" />}
          iconColor={"text-blue-600"}
          iconBg={"bg-[rgba(219,234,254)]"}
          change={"Across 4 tanks"}
          changeColor="text-blue-600"
        />
        <StatsCard
          title={"Current Level"}
          value={"1175"}
          icon={<IoIosWater size={25} color="rgba(5,150,105)" />}
          iconColor="text-[rgba(5,150,105)]"
          iconBg={"bg-[rgba(220,252,231)]"}
          change={"10,200L available"}
          changeColor="text-[rgba(5,150,105)]"
        />
        <StatsCard
          title={"Today's Usage"}
          value={"72"}
          icon={<BsGraphUp size={25} color="rgba(220,38,38)" />}
          iconColor="text-[rgba(220,38,38)]"
          iconBg="bg-[rgba(255,237,213)]"
          change={"Average: 2,200L"}
          changeColor="text-[rgba(220,38,38)]"
        />
        <StatsCard
          title={"Tanks Low"}
          value={"15"}
          icon={<IoIosWarning size={25} color="rgba(220,38,38)" />}
          iconColor="text-[rgba(220,38,38)]"
          iconBg="bg-[rgba(254,226,256)]"
          change={"Need attention"}
          changeColor="text-[rgba(220,38,38)]"
        />
      </div>
      <div className="flex justify-between items-center py-2 mt-3">
        {" "}
        <label className="font-semibold bg-primary text-white px-4 py-2 rounded-lg">
          Watertank Available - {waterDetails.length}
        </label>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-primary hover:bg-primary-to text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
          <Plus className="w-4 h-4" />
          Add Water tank
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-2 gap-4 md:gap-6 mt-5">
        {waterDetails.map((waterTank) => (
          <TankCard
            key={waterTank?.tank_id}
            tankId={waterTank?.tank_id}
            title={waterTank?.tank_name}
            mode={"Critical"}
            capacity={waterTank?.capacity}
            location={waterTank?.location}
            level={15}
            Etime={"2 hours"}
            LRtime={"2 days ago"}
            icon={<IoIosWarning />}
            icon_tag={"Send Alert"}
            color={getRandomColor()}
            onDelete={() => handleWatertankDelete(waterTank)}
            onEdit={() => handleWatertankEdit(waterTank)}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-6">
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
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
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
            {/* <h3 className="text-lg font-medium text-gray-600 mb-1">
                        Attendance Trend Chart
                      </h3> */}
            {/* <p className="text-sm text-gray-500">
                        Interactive chart showing daily attendance patterns
                      </p> */}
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
        <div className="bg-white rounded-lg shadow-sm p-6 flex flex-col justify-around">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">
              Recent Alerts
            </h2>
          </div>

          <div className="space-y-4">
            {recentAlertsData.map((item) => (
              <div
                className="border-l-4 border-red-500 bg-red-50 p-4 rounded-lg"
                key={item.title}>
                <div className="flex justify-between items-start">
                  <div className="w-full">
                    <div className="font-medium text-red-800 flex items-center gap-2 justify-between">
                      {item.title}
                      <ExternalLink className="w-4 h-4" />
                    </div>
                    <p className="text-red-700 text-sm mt-1">{item.subtitle}</p>
                    <p className="text-red-600 text-xs mt-1">{item.hrs}</p>
                  </div>
                </div>
              </div>
            ))}

            {/* <div className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded-r-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium text-yellow-800 flex items-center gap-2">
                              Bus #7 Delayed
                              <ExternalLink className="w-4 h-4" />
                            </h3>
                            <p className="text-yellow-700 text-sm mt-1">
                              Route 3 - 15 min late
                            </p>
                            <p className="text-yellow-600 text-xs mt-1">1 hour ago</p>
                          </div>
                        </div>
                      </div>
      
                      <div className="border-l-4 border-orange-500 bg-orange-50 p-4 rounded-r-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium text-orange-800 flex items-center gap-2">
                              Water Overuse
                              <ExternalLink className="w-4 h-4" />
                            </h3>
                            <p className="text-orange-700 text-sm mt-1">
                              Class 8A exceeded limit
                            </p>
                            <p className="text-orange-600 text-xs mt-1">
                              3 hours ago
                            </p>
                          </div>
                        </div>
                      </div> */}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-center">
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              View All Alerts
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <AddWatertankModal
          isOpen={isModalOpen}
          watertankDetail={currentSelectedWatertank}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelectedWatertank({});
          }}
          onSave={handleSaveBus}
        />
      )}
    </div>
  );
};

export default Page;
