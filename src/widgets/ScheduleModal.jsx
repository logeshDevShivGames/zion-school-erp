"use client"
import React, { useState } from 'react'
import { IoClose } from "react-icons/io5";
import Button from "@/components/ui/Button";

const ScheduleModal = ({ show, onClose, onSave }) => {
    const [schedule, setSchedule] = useState({
        morning: { start_hour: 7, start_minute: 15, end_hour: 8, end_minute: 0 },
        evening: { start_hour: 14, start_minute: 15, end_hour: 15, end_minute: 0 },
    });

    if (!show) return null;

    const handleChange = (session, field, value) => {
        setSchedule((prev) => ({
            ...prev,
            [session]: { ...prev[session], [field]: value },
        }));
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[1000]">
            <div className="bg-white w-96 rounded-2xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Update Schedule
                    </h2>

                    <Button
                        bgColor="bg-transparent"
                        onClick={onClose}
                        textColor="text-gray-500 hover:text-gray-700"
                        className="!p-0"
                    >
                        <IoClose size={24} />
                    </Button>
                </div>
                {["morning", "evening"].map((session) => (
                    <div key={session} className="mb-4 rounded-lg py-3">
                        <h3 className="text-sm font-semibold capitalize text-gray-700 mb-2">
                            {session} Session
                        </h3>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="flex items-center gap-1">
                                <input
                                    type="number"
                                    className="border rounded px-2 py-1 text-sm w-20"
                                    value={schedule[session].start_hour || ""}
                                    onChange={(e) =>
                                        handleChange(session, "start_hour", +e.target.value)
                                    }
                                    placeholder="Start Hour"
                                />
                                <span className="text-gray-500 text-xs">hrs</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <input
                                    type="number"
                                    className="border rounded px-2 py-1 text-sm w-20"
                                    value={schedule[session].start_minute}
                                    onChange={(e) =>
                                        handleChange(session, "start_minute", +e.target.value)
                                    }
                                    placeholder="Start Min"
                                />
                                <span className="text-gray-500 text-xs">hrs</span>
                            </div>
                            <input
                                type="number"
                                className="border rounded px-2 py-1 text-sm"
                                value={schedule[session].end_hour}
                                onChange={(e) =>
                                    handleChange(session, "end_hour", +e.target.value)
                                }
                                placeholder="End Hour"
                            />
                            <input
                                type="number"
                                className="border rounded px-2 py-1 text-sm"
                                value={schedule[session].end_minute}
                                onChange={(e) =>
                                    handleChange(session, "end_minute", +e.target.value)
                                }
                                placeholder="End Min"
                            />
                        </div>
                    </div>
                ))}

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm bg-gray-200 rounded-lg hover:bg-gray-300"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onSave(schedule)}
                        className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ScheduleModal