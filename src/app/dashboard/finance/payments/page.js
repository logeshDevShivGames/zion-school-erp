"use client";
import React, { useState } from "react";
import { PiNoteFill } from "react-icons/pi";
import { PiStudentFill } from "react-icons/pi";
import { FaChalkboardTeacher } from "react-icons/fa";
import { FaBus } from "react-icons/fa6";
import { StatsCard } from "@/widgets/StatsCard";
import { Download, Calendar } from "lucide-react";
import CollectionCard from "@/widgets/CollectionCard";
import { useRouter } from "next/navigation";
import FormField from "@/components/ui/FormField";
import DateInput from "@/components/ui/DateInput";
import Button from "@/components/ui/Button";

const Page = () => {
  const [statsData, setStatsData] = useState([
    {
      title: "Total Collection",
      value: "21",
      change: "+2.5% this year",
      icon: <PiStudentFill size={25} color="text-selected" />,
      iconColor: "text-selected",
      iconBg: "bg-[rgba(219,234,254)]",
    },
    {
      title: "Staffs",
      value: "20",
      change: "+3 new this year",
      icon: <FaChalkboardTeacher size={25} color="rgba(5,150,105)" />,
      iconColor: "text-[rgba(5,150,105)]",
      iconBg: "bg-[rgba(220,252,231)]",
    },
    {
      title: "Today's Attendance",
      value: "2%",
      change: "Above average",
      icon: <PiNoteFill size={25} color="rgba(5,150,105)" />,
      iconColor: "text-[rgba(5,150,105)]",
      iconBg: "bg-[rgba(220,252,231)]",
    },
    {
      title: "Active Buses",
      value: "60",
      change: "2 delayed",
      icon: <FaBus size={25} color="rgba(234,88,12)" />,
      iconColor: "text-[rgba(234,88,12)]",
      iconBg: "bg-[rgba(255,237,213)]",
    },
  ]);
  const [dateRange, setDateRange] = useState("18-10-2025 - 18-10-2025");
  const [startDate, setStartDate] = useState("2025-10-18");
  const [endDate, setEndDate] = useState("2025-10-18");
  const [isLoading, setIsLoading] = useState(false);
  const route = useRouter();

  const handleDateChange = (e, isStart) => {
    const date = e.target.value;
    const formattedDate = date
      ? new Date(date).toLocaleDateString("en-GB")
      : "";

    if (isStart) {
      setStartDate(date);
    } else {
      setEndDate(date);
    }

    if (startDate && endDate) {
      const start = isStart
        ? formattedDate
        : new Date(startDate).toLocaleDateString("en-GB");
      const end = isStart
        ? new Date(endDate).toLocaleDateString("en-GB")
        : formattedDate;
      setDateRange(`${start} - ${end}`);
    }
  };

  const handleFetch = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      //   alert(`Fetching data for range: ${dateRange}`);
    }, 1000);
  };

  //   const handleExport = () => {
  //     alert(`Exporting data for range: ${dateRange}`);
  //   };

  return (
    <div className="flex w-full h-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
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

      {/* <div className="min-h-screen bg-gray-50 p-8"> */}
      <div className="w-full mx-auto py-5">
        {/* Date Range Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 flex-wrap ">
            {/* Date Range Display */}
            <div className="flex-1 min-w-96">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Date Range
              </label>
              <div className="relative flex items-center">
                <Calendar className="absolute left-3 w-5 h-5 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={dateRange}
                  readOnly
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 focus:outline-none"
                />
              </div>
            </div>

            {/* Hidden Date Inputs */}
            <div className="hidden">
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleDateChange(e, true)}
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => handleDateChange(e, false)}
              />
            </div>

            {/* Date Picker Overlay */}
            <div className="flex gap-2 items-end">
              <FormField id={"from"} label="From *">
                <DateInput
                  type="date"
                  value={startDate}
                  onChange={(e) => handleDateChange(e, true)}
                  required
                />
              </FormField>
              <FormField id={"to"} label="To *">
                <DateInput
                  type="date"
                  value={endDate}
                  onChange={(e) => handleDateChange(e, false)}
                  required
                />
              </FormField>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 items-center mt-6">
              <Button
                onClick={handleFetch}
                disabled={isLoading}
                bgColor="bg-blue-500 hover:bg-blue-600">
                {isLoading ? "Loading..." : "Fetch"}
              </Button>
              <Button
                onClick={() =>
                  route.push("/dashboard/finance/payments/create")
                }>
                Create
              </Button>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-5">
          <div className="text-center text-gray-400">
            <div className="grid grid-cols-[repeat(auto-fill,_minmax(300px,_1fr))] gap-10 pl-3">
              <CollectionCard
                studentName="Arun Kumar"
                amount="12500"
                date="18 Oct 2025"
                status="Paid"
              />
              <CollectionCard
                studentName="Priya Sharma"
                amount="9800"
                date="17 Oct 2025"
                status="Pending"
              />
              <CollectionCard
                studentName="Ravi Raj"
                amount="4500"
                date="15 Oct 2025"
                status="Overdue"
              />
            </div>
            {/* <p className="text-lg">No data to display</p>
            <p className="text-sm mt-1">
              Click "Fetch" to load collection data
            </p> */}
          </div>
        </div>
      </div>
      {/* </div> */}
    </div>
  );
};

export default Page;
