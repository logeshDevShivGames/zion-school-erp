import React from "react";

export const StatsCard = ({
  title,
  value,
  change,
  icon,
  changeColor = "text-green-600",
  iconColor = "text-blue-500",
  iconBg='bg-[#F5F8FF]'
}) => (
  <div className="w-full sm:min-w-[250px] rounded-xl bg-white  lg:rounded-2xl p-3 sm:p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow text-left">
    <div className="flex items-center justify-between gap-3 sm:gap-4">
      <div className="flex-1">
        <p className="text-[10px] sm:text-sm text-gray-600 font-medium">{title}</p>
        <p className={`text-3xl sm:text-2xl font-bold ${iconColor} mt-0.5 sm:mt-1`}>{value}</p>
        {change && (
          <p className={`text-[10px] sm:text-sm mt-0.5 sm:mt-1 ${changeColor}`}>{change}</p>
        )}
      </div>
      <div
        className={`${iconColor} ${iconBg} p-1 sm:p-4 rounded-xl flex items-center justify-center text-base sm:text-xl`}
      >
        {icon}
      </div>
    </div>
  </div>
);
