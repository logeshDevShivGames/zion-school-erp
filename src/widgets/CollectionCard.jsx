"use client";
import React from "react";
import { FaUserGraduate } from "react-icons/fa";
import { MdCurrencyRupee } from "react-icons/md";
import { BsCheckCircleFill, BsExclamationCircleFill, BsClockFill } from "react-icons/bs";

const CollectionCard = ({ studentName, amount, date, status }) => {
    const statusConfig = {
        Paid: {
            text: "Paid",
            color: "text-green-700 bg-green-100 border-green-300",
            icon: <BsCheckCircleFill className="text-green-500" size={14} />,
            strip: "border-l-green-500",
        },
        Pending: {
            text: "Pending",
            color: "text-yellow-700 bg-yellow-100 border-yellow-300",
            icon: <BsClockFill className="text-yellow-500" size={14} />,
            strip: "border-l-yellow-400",

        },
        Overdue: {
            text: "Overdue",
            color: "text-red-700 bg-red-100 border-red-300",
            icon: <BsExclamationCircleFill className="text-red-500" size={14} />,
            strip: "border-l-red-400",

        },
    };

    const { color, icon, strip } = statusConfig[status] || statusConfig.Pending;

    return (
        <div className={`relative bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-lg transition-all overflow-hidden group border-l-5 ${strip}`}>
            <div className="flex justify-between items-center px-6 py-5 gap-10">
                {/* Left Section */}
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition-all">
                        <FaUserGraduate size={22} />
                    </div>
                    <div>
                        <h3 className="text-[16px] font-semibold text-gray-800 leading-tight">
                            {studentName}
                        </h3>
                        <p className="text-sm text-gray-500">{date}</p>
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex flex-col items-end">
                    <div className="flex items-center text-gray-900 font-semibold text-lg">
                        <MdCurrencyRupee size={18} />
                        {amount}
                    </div>

                    <div
                        className={`mt-2 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 border ${color}`}
                    >
                        {icon}
                        <span>{status}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CollectionCard;
