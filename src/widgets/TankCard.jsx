import React from "react";
import { RiEditFill } from "react-icons/ri";
import { MdDeleteForever } from "react-icons/md";

const colorMap = {
  red: {
    border: "border-red-200",
    bg: "bg-red-600",
    hover: "hover:bg-red-700",
    text: "text-red-600",
    bgLight: "bg-red-50",
  },
  yellow: {
    border: "border-yellow-200",
    bg: "bg-yellow-500",
    hover: "hover:bg-yellow-600",
    text: "text-yellow-600",
    bgLight: "bg-yellow-50",
  },
  green: {
    border: "border-green-200",
    bg: "bg-green-600",
    hover: "hover:bg-green-700",
    text: "text-green-600",
    bgLight: "bg-green-50",
  },
  blue: {
    border: "border-blue-200",
    bg: "bg-blue-600",
    hover: "hover:bg-blue-700",
    text: "text-blue-600",
    bgLight: "bg-blue-50",
  },
};

const TankCard = ({
  title,
  mode,
  capacity,
  location,
  level,
  Etime,
  LRtime,
  icon,
  icon_tag,
  color,
  onDelete,
  onEdit,

}) => {
  const styles = colorMap[color] || colorMap.red;

  return (
    <div

      className={` border ${styles.border} rounded-lg p-4 shadow-sm bg-white`}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-gray-800">{title}</h2>
          <span
            className={`text-xs ${styles.bgLight} ${styles.text} px-3 py-0.5 rounded-full`}
          >
            {mode}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <RiEditFill className="text-gray-500 hover:text-blue-700" size={20} onClick={() => onEdit && onEdit()} />
          <MdDeleteForever className="text-gray-500 hover:text-red-700" size={20} onClick={() => onDelete && onDelete()} />
        </div>
      </div>

      {/* Capacity */}
      <p className="text-sm text-gray-600 mb-4">
        Capacity: <span className="font-medium">{capacity}L</span> • Location:{" "}
        {location}
      </p>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className={`flex justify-between text-sm font-medium ${styles.text}`}>
          <span>Current Level</span>
          <span>{level}%</span>
        </div>
        <div className="w-full h-3 bg-gray-200 rounded-full mt-1">
          <div
            className={`h-3 ${styles.bg} rounded-full`}
            style={{ width: `${level}%` }}
          ></div>
        </div>
        <p className={`text-right ${styles.text} font-semibold mt-1`}>
          {(capacity * level) / 100}L Remaining
        </p>
      </div>

      {/* Time Info */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className={`${styles.bgLight} p-3 rounded-lg text-center`}>
          <p className="text-xs text-gray-600">Estimated Time</p>
          <p className={`${styles.text} font-semibold`}>~{Etime}</p>
        </div>
        <div className="bg-gray-50 p-3 rounded-lg text-center">
          <p className="text-xs text-gray-600">Last Refill</p>
          <p className="text-gray-800 font-semibold">{LRtime}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center">
        <button
          className={`flex items-center gap-1 ${styles.bg} ${styles.hover} text-white px-3 py-2 rounded-lg text-sm font-medium`}
        >
          {icon}
          {icon_tag}
        </button>
        <button className={`${styles.text} text-sm font-medium hover:underline`}>
          View Details
        </button>
      </div>
    </div>
  );
};

export default TankCard;
