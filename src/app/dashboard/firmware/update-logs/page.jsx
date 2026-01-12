"use client"
import Pagination from '@/components/Pagination';
import Button from '@/components/ui/Button';
import React, { useEffect, useMemo, useState } from 'react'
import { Eye, Edit, Trash2, Plus } from "lucide-react";
import AddFirmware from '@/widgets/AddFirmware';
import FormField from '@/components/ui/FormField';
import TextInput from '@/components/ui/TextInput';
import SelectInput from '@/components/ui/SelectInput';
import EditDeviceFirmware from '@/widgets/EditDeviceFirmware';
import Checkbox from '@/components/ui/Checkbox';
import { useDispatch } from 'react-redux';
import { get } from '@/lib/apiClient';
import { setIsLoader } from '@/redux/slice';

const data = [
    { id: 1, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'updated firmware v2.0', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Active', fw_version: 'v2.1', device_type: 'Bus' },
    { id: 2, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'updated firmware v2.0', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Inactive', fw_version: 'v2.1', device_type: 'School' },
    { id: 3, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'updated firmware v2.0', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Active', fw_version: 'v2.1', device_type: 'Bus' },
    { id: 4, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'updated firmware v2.0', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Active', fw_version: 'v2.1', device_type: 'School' },
    { id: 5, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'updated firmware v2.0', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Inactive', fw_version: 'v2.1', device_type: 'Bus' },
]

const page = () => {
    const dispatch = useDispatch();

    const [filters, setFilters] = useState({
        class: "All Devices",
        section: "All Sections",
        bloodGroup: "All Bloods",
        busRoute: "All Routes",
        transport_fn: "All Transports (FN)",
        transport_an: "All Transports (AN)",
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentSelectedStudent, setCurrentSelectedStudent] = useState({});
    const [deviceList, setDeviceList] = useState([]);

    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        getDeviceList();
    }, []);

    async function getDeviceList() {
        dispatch(setIsLoader(true));
        try {
            const response = await get("/api/firmware/update-logs");
            // console.log("response", response);
            dispatch(setIsLoader(false));

            if (response.status) {
                console.log(response)
                const result = response?.logs?.result;

                setDeviceList(result);
            } else {
                throw new Error("firmware response invalid");
            }
        } catch (err) {
            dispatch(setIsLoader(false));

            console.error("Error fetching firmware:", err);
        }
    }

    const clearAllFilters = () => {
        console.log("triggered");
        setFilters({
            class: "All Devices",
            section: "All Sections",
            bloodGroup: "All Bloods",
            busRoute: "All Routes",
            transport_fn: "All Transports (FN)",
            transport_an: "All Transports (AN)",
        });
        setSearchQuery("");
        setCurrentPage(1);
    };


    const filteredStudents = useMemo(() => {
        return data.filter((s) => {
            const matchClass =
                filters.class === "All Devices" || s.device_type === filters.class;

            const matchSearch =
                searchQuery.trim() === "" ||
                s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                s.location.toLowerCase().includes(searchQuery.toLowerCase());

            return matchClass && matchSearch;
        });
    }, [filters, data, searchQuery]);


    const handleSaveBus = (file) => {
        console.log("Uploaded File:", file);

        // here you can upload file to API
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setCurrentPage(1);
    };

    const getTypeBadge = (status) => {
        if (status === "success") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                    Success
                </span>
            );
        } else if (status === "failed") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
                    Failed
                </span>
            );
        }
        // else if (status === "water-tank") {
        //     return (
        //         <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
        //             Water-tracker
        //         </span>
        //     );
        // }
        return (
            <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                {status}
            </span>
        );
    };
    const getDeviceTypeBadge = (status) => {
        if (status === "Bus") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                    &nbsp; &nbsp;&nbsp;Bus&nbsp;&nbsp;&nbsp;
                </span>
            );
        } else if (status === "School") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-800">
                    School
                </span>
            );
        }
        else if (status === "Water") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-pink-100 text-pink-800">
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

    function formatDate(dateString) {
        if (!dateString) return "-";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-GB"); // gives DD/MM/YYYY
    }


    return (
        <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-6">

            {/* ====================== HEADER ====================== */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between flex-col sm:flex-row p-5 border-b border-gray-200 gap-3">
                    <h2 className="text-xl font-semibold text-gray-900 tracking-tight">
                        Logs history
                    </h2>

                    {/* <div className="flex items-center gap-2">
                        <Button
                            onClick={() => setIsModalOpen(true)}
                            className="!px-4 !py-2"
                        >
                            <Plus size={18} className="mr-1" />
                            Upload New Firmware
                        </Button>
                    </div> */}
                </div>



                {/* ====================== DEVICE LIST ====================== */}
                <div className="p-5">

                    <div className="rounded-lg border-gray-200 bg-white">
                        {deviceList.map((item) => (
                            <div
                                key={item.id}
                                className="flex justify-between items-center py-3 border-b border-gray-200 last:border-0"
                            >
                                <div className="flex items-center gap-3">
                                    <div>
                                        <p className="font-medium text-gray-900">{item.device_type}</p>
                                        <p className="text-xs text-gray-500">{item.message}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    {/* {getDeviceTypeBadge(item.device_type)} */}
                                    {getTypeBadge(item.status)}
                                    <span className="text-sm text-gray-600">
                                        {formatDate(item.created_at)}
                                    </span>
                                </div>
                            </div>
                        ))}

                        {deviceList?.length === 0 && (
                            <tr>
                                <td colSpan={9} className="text-center py-6 text-gray-500">
                                    No logs found.
                                </td>
                            </tr>
                        )}

                    </div>

                    {/* <Button
                        onClick={() => setIsModalOpen(true)}
                        className="!px-6 !py-2 mt-5 w-fit mx-auto"
                        disabled={false}
                    >
                        Push Firmware Update
                    </Button> */}
                </div>
            </div>

            {/* ====================== MODAL ====================== */}
            {isModalOpen && (
                <EditDeviceFirmware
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
    );


}

export default page