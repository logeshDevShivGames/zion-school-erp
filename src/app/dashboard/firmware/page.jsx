"use client"
import Pagination from '@/components/Pagination';
import Button from '@/components/ui/Button';
import React, { useEffect, useState } from 'react'
import {
    Eye, Edit, Trash2, Plus, Download
} from "lucide-react";
import AddFirmware from '@/widgets/AddFirmware';
import { useDispatch } from 'react-redux';
import { setIsLoader } from '@/redux/slice';
import { get, post } from '@/lib/apiClient';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';


const page = () => {
    const dispatch = useDispatch();
    const router = useRouter();
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentSelectedStudent, setCurrentSelectedStudent] = useState({});
    const [firmware, setFirmware] = useState([]);
    
    useEffect(() => {
        getAllFirmware();
    }, []);

    async function getAllFirmware() {
        dispatch(setIsLoader(true));
        try {
            const response = await get("/api/firmware/all");
            // console.log("response", response);
            dispatch(setIsLoader(false));

            if (response.status) {
                console.log(response)
                const result = response?.firmwares?.result;

                setFirmware(result);
            } else {
                throw new Error("firmware response invalid");
            }
        } catch (err) {
            dispatch(setIsLoader(false));

            console.error("Error fetching firmware:", err);
        }
    }

    const handleSaveBus = () => {
        getAllFirmware();

    };

    const handleDelete = (data) => {
        const confirmDelete = window.confirm(
            `Are you sure you want to delete firmware "${data?.id
            }"?`
        );

        if (!confirmDelete) return;

        getDeleteFirmware(data?.id)
    };

    async function getDeleteFirmware(data) {
        try {
            const response = await post("api/firmware/delete", {
                id: data,
            });

            if (response.status) {
                toast.success(response?.message);
                getAllFirmware();
            } else {
                toast.success(response?.message);

                throw new Error("Firmware response invalid");
            }
        } catch (err) {
            toast.success(response?.err);

            console.error("Error fetching firmware:", err);
        }
    }

    const getTypeBadge = (status) => {
        if (status === "bus") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                    Bus-tracker
                </span>
            );
        } else if (status === "school") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                    School-tracker
                </span>
            );
        }
        else if (status === "water-tank") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                    Water-tracker
                </span>
            );
        }
        return (
            <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                {status}
            </span>
        );
    };

    function formatFileSize(bytes) {
        if (bytes === 0 || !bytes) return "0 B";

        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        const sizes = ["B", "KB", "MB", "GB", "TB"];

        const value = bytes / Math.pow(1024, i);

        return `${value.toFixed(2)} ${sizes[i]}`;
    }

    function formatDate(dateString) {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-GB"); // gives DD/MM/YYYY
    }

    return (
        <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-[10px] mb-4">
            <div className="bg-white rounded-lg border border-gray-200 ">

                <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Firmware List
                    </h2>
                    <div className="text-sm text-gray-600 flex  sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
                        <Button onClick={() => setIsModalOpen(true)}>
                            <Plus className="w-4 h-4" />
                            Add Firmware
                        </Button>

                        <div>
                            Showing {(currentPage - 1) * perPage + 1}-
                            {Math.min(currentPage * perPage, firmware?.length)} of{" "}
                            {firmware?.length}
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="lg:w-full w-[270%] sm:w-[200%]">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    File name
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Version
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    size
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Uploaded date
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    type
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {firmware.map((student) => (
                                <tr key={student?.id} className="hover:bg-blue-50">
                                    <td className="px-4 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="block">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {student?.file_name}
                                                </div>
                                                {/* <div className="text-sm text-gray-500">
                                                {student.rfid_card_number}
                                            </div> */}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 text-sm text-gray-900 block">
                                        {student?.version}
                                    </td>
                                    <td className="px-4 py-4 text-sm text-gray-900">
                                        {formatFileSize(student?.file_size)}

                                    </td>
                                    <td className="px-4 py-4 text-sm">
                                        {formatDate(student?.uploaded_at)}
                                    </td>
                                    <td className="px-4 py-4 text-sm">{getTypeBadge(student?.type)}</td>

                                    <td className="px-4 py-4">
                                        <div className="flex space-x-2">
                                            <Button
                                                onClick={() => router.push(`${process.env.NEXT_PUBLIC_API_URL}${student?.file_path}`)}
                                                bgColor="bg-transparent"
                                                textColor="text-blue-600"
                                                className="!p-1  hover:bg-blue-50 rounded"
                                            >
                                                <Download className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                onClick={() => handleDelete(student)}
                                                bgColor="bg-transparent"
                                                textColor="text-red-600"
                                                className="!p-1  hover:bg-red-50 rounded"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {firmware?.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="text-center py-6 text-gray-500">
                                        No firmware found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div>
                    <Pagination
                        currentPage={currentPage}
                        // totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        perPage={perPage}
                        setPerPage={setPerPage}
                    />
                </div>
            </div>

            {isModalOpen && (
                <AddFirmware
                    isOpen={isModalOpen}
                    studentDetail={currentSelectedStudent}
                    onClose={() => {
                        setIsModalOpen(false);
                        setCurrentSelectedStudent({});
                    }}
                    onSave={handleSaveBus}
                />
            )}
        </div>
    )
}

export default page