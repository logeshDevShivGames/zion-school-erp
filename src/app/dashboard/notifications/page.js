"use client";

import { StatsCard } from "@/widgets/StatsCard";
import React, { useState } from "react";
import { FaWater } from "react-icons/fa";
import { IoIosWater } from "react-icons/io";
import { BsGraphUp } from "react-icons/bs";
import { IoIosWarning } from "react-icons/io";
import { FaTelegramPlane } from "react-icons/fa";
import { ImPower } from "react-icons/im";
import { MdOutlineAccessTimeFilled } from "react-icons/md";
import { MdGppGood } from "react-icons/md";
import {
  Settings,
  Droplet,
  Bus,
  UserCheck,
  Bell,
  MapPin,
  Eye,
  Share2,
} from "lucide-react";
import { FaDroplet } from "react-icons/fa6";

const Page = () => {
  const [toggleStates, setToggleStates] = useState({
    lowWaterStorage: true,
    waterOveruse: true,
    studentMissedBus: true,
    lateArrival: false,
    studentAbsent: true,
    lateEntry: true,
  });

  const handleToggle = (key) => {
    setToggleStates((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const NotificationCard = ({ icon: Icon, title, children, configureLink }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5 text-blue-500" />
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        </div>
        <button className="text-blue-500 text-sm font-medium hover:underline">
          {configureLink}
        </button>
      </div>
      <div className="space-y-6">{children}</div>
    </div>
  );

  const Toggle = ({ isOn, onToggle }) => (
    <div
      onClick={onToggle}
      className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
        isOn ? "bg-blue-500" : "bg-gray-300"
      }`}
    >
      <div
        className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
          isOn ? "translate-x-6" : ""
        }`}
      />
    </div>
  );

  const AlertItem = ({
    title,
    description,
    sms,
    whatsapp,
    recipients,
    toggleKey,
    isActive,
  }) => (
    <div className="space-y-3 bg-gray-50 p-5">
      <div className="flex items-center justify-between ">
        <div>
          <h3 className="font-medium text-gray-800">{title}</h3>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
        <div className="flex items-center gap-3">
          <Toggle
            isOn={toggleStates[toggleKey]}
            onToggle={() => handleToggle(toggleKey)}
          />
          <Settings className="w-5 h-5 text-gray-400 cursor-pointer hover:text-gray-600" />
        </div>
      </div>
      <div className="flex items-center gap-4 text-sm">
        {sms && (
          <div className="flex items-center gap-1">
            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
              SMS
            </span>
          </div>
        )}
        {whatsapp && (
          <div className="flex items-center gap-1">
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
              WhatsApp
            </span>
          </div>
        )}
        <span className="text-gray-500">→ {recipients}</span>
      </div>
    </div>
  );

  return (
    <div className="flex w-full h-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        <StatsCard
          title={"Sent Today"}
          value={"47"}
          icon={<FaTelegramPlane size={25} color="rgba(5,150,105)" />}
          iconColor="text-[rgba(5,150,105)]"
          iconBg={"bg-[rgba(220,252,231)]"}
          change={"All channels"}
          changeColor="text-[rgba(5,150,105)]"
        />
        <StatsCard
          title={"Active Triggers"}
          value={"12"}
          icon={<ImPower size={25} color="text-blue-600" />}
          iconColor={"text-blue-600"}
          iconBg={"bg-[rgba(219,234,254)]"}
          change={"Automated alert"}
          changeColor="text-blue-600"
        />
        <StatsCard
          title={"Pending Queue"}
          value={"3"}
          icon={<MdOutlineAccessTimeFilled size={25} color="rgba(234,88,12)" />}
          iconColor="text-[rgba(234,88,12)]"
          iconBg="bg-[rgba(255,237,213)]"
          change={"Awaiting delivery"}
          changeColor="text-[rgba(234,88,12)]"
        />
        <StatsCard
          title={"Success Rate"}
          value={"98.5%"}
          icon={<MdGppGood size={25} color="rgba(147,51,234)" />}
          iconColor="text-[rgba(147,51,234)]"
          iconBg="bg-[rgba(243,232,255)]"
          change={"Last 30 days"}
          changeColor="text-[rgba(147,51,234)]"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 md:gap-6 mt-6 ">
        {/* Water Management */}
        <NotificationCard
          icon={Droplet}
          title="Water Management"
          configureLink="Configure All"
        >
          <AlertItem
            title="Low Water Storage"
            description="When tank level < 20%"
            sms={true}
            whatsapp={true}
            recipients="5 staff members"
            toggleKey="lowWaterStorage"
          />
          <AlertItem
            title="Water Overuse Alert"
            description="When student exceeds daily limit"
            sms={true}
            recipients="Parents"
            toggleKey="waterOveruse"
          />
        </NotificationCard>

        <NotificationCard
          icon={Bus}
          title="Transport Alerts"
          configureLink="Configure All"
        >
          <AlertItem
            title="Student Missed Bus"
            description="When expected student not on bus"
            sms={true}
            whatsapp={true}
            recipients="Parents"
            toggleKey="studentMissedBus"
          />
          <AlertItem
            title="Late Arrival/Exit"
            description="When bus is delayed > 15 minutes"
            sms={true}
            recipients="Parents on route"
            toggleKey="lateArrival"
          />
        </NotificationCard>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 mt-6 ">
        <div className="w-full col-span-2">
          <NotificationCard
            icon={UserCheck}
            title="Attendance Alerts"
            configureLink="Configure All"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AlertItem
                title="Student Absent"
                description="Daily absence notification to parents"
                sms={true}
                whatsapp={true}
                recipients="Parents"
                toggleKey="studentAbsent"
              />
              <AlertItem
                title="Late Entry Alert"
                description="When student arrives after 8:30 AM"
                sms={true}
                recipients="Parents"
                toggleKey="lateEntry"
              />
            </div>
          </NotificationCard>
        </div>

        <div className=" bg-white rounded-lg shadow-sm border border-gray-200 p-6 col-span-2 w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Notifications
            </h2>
            <span className="text-sm text-gray-600">View All History</span>
          </div>

          {/* Bus Card */}
          <div className="bg-red-50 border-red-500 rounded-lg p-4 border-l-4">
            <div className="flex items-center justify-between flex-col ">
              <div className="flex items-start gap-4 justify-between w-full">
                <div className="rounded-lg flex items-center justify-center gap-2">
                  <div className="p-2 rounded-lg flex items-center justify-center bg-red-100">
                    <FaDroplet size={15} color="red" />
                  </div>
                  <h3 className="font-medium text-red-800">
                    Tank A Critical Level
                  </h3>
                </div>

                <div className="flex gap-2">
                  <label className="text-xs text-red-600">2 hours ago</label>
                  {/* <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg">
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                    <Settings className="w-4 h-4" />
                  </button> */}
                </div>
              </div>

              <div className="flex gap-2">
                <label className="text-sm text-red-600 mt-1">
                  Sent to 5 staff members
                </label>
              </div>

              {/* <div className="text-right">
                  <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                    <MapPin className="w-4 h-4" />
                    Near School Gate
                  </div>
                  <div className="flex items-center gap-1 text-sm font-medium text-green-600">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    ETA: 5 min
                  </div>
                </div> */}

              <div className="flex items-center gap-4 mt-2 self-start">
                <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                  SMS: 5 sent
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                  Whatsapp:5 sent
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                  100% delivered
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
