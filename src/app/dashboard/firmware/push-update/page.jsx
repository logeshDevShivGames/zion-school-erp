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
import { get, post } from '@/lib/apiClient';
import { setIsLoader } from '@/redux/slice';
import toast from 'react-hot-toast';

const data = [
    { id: 1, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'test 99', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Active', fw_version: 'v2.1', device_type: 'Bus' },
    { id: 2, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'test 91', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Inactive', fw_version: 'v2.1', device_type: 'School' },
    { id: 3, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'test 93', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Active', fw_version: 'v2.1', device_type: 'Bus' },
    { id: 4, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'test 95', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Active', fw_version: 'v2.1', device_type: 'School' },
    { id: 5, name: 'bus-tracker-wifi-only-0C52EE124B00', location: 'test 97', size: '1.2MB', uploaded_date: '10-11-2025', status: 'Inactive', fw_version: 'v2.1', device_type: 'Bus' },
]

const page = () => {
    const dispatch = useDispatch();
    const [filters, setFilters] = useState({
        class: "All Types",
        section: "All Sections",
        bloodGroup: "All Bloods",
        busRoute: "All Routes",
        transport_fn: "All Transports (FN)",
        transport_an: "All Transports (AN)",
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentSelectedStudent, setCurrentSelectedStudent] = useState([]);
    const [deviceType, setDeviceType] = useState([]);
    const [deviceList, setDeviceList] = useState([]);
    const [deviceDropdown, setDeviceDropdown] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedFirmwareId, setSelectedFirmwareId] = useState('');


    useEffect(() => {
        getDeviceType();
        getDeviceList();
        getDeviceDropdown();
    }, []);

    async function getDeviceType() {
        dispatch(setIsLoader(true));
        try {
            const response = await get("/api/firmware/device-types");
            // console.log("response", response);
            dispatch(setIsLoader(false));

            if (response.status) {
                console.log(response)
                const result = response?.types?.result;

                setDeviceType(result);
            } else {
                throw new Error("firmware response invalid");
            }
        } catch (err) {
            dispatch(setIsLoader(false));

            console.error("Error fetching firmware:", err);
        }
    }

    async function getDeviceDropdown() {
        dispatch(setIsLoader(true));
        try {
            const response = await get("/api/firmware/list");
            // console.log("response", response);
            dispatch(setIsLoader(false));

            if (response.status) {
                console.log(response)
                const result = response?.list?.result;

                setDeviceDropdown(result);
            } else {
                throw new Error("firmware response invalid");
            }
        } catch (err) {
            dispatch(setIsLoader(false));

            console.error("Error fetching firmware:", err);
        }
    }

    async function getDeviceList() {
        dispatch(setIsLoader(true));
        try {
            const response = await get("/api/firmware/devices");
            // console.log("response", response);
            dispatch(setIsLoader(false));

            if (response.status) {
                console.log(response)
                const result = response?.devices;

                setDeviceList(result);
            } else {
                throw new Error("firmware response invalid");
            }
        } catch (err) {
            dispatch(setIsLoader(false));

            console.error("Error fetching firmware:", err);
        }
    }

    const handleSaveBus = async () => {

        if (currentSelectedStudent.length === 0)
            return alert("Select at least one device");

        if (!selectedFirmwareId)
            return alert("Select a firmware");

        const payload = {
            deviceIds: currentSelectedStudent,
            firmwareId: selectedFirmwareId
        };
        console.log(payload)

        try {
            const response = await post("/api/firmware/push-update", payload);
            console.log("Uploaded:", response);

            if (response.status) {
                toast.success(response.message || "updated successfully")
            }
        } catch (err) {
            console.error("Upload error:", err);
        }
    };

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


    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setSelectedFirmwareId('')
        setCurrentPage(1);
    };

    const getTypeBadge = (status) => {
        if (status === "vehicle") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                    Vehicle
                </span>
            );
        } else if (status === "school") {
            return (
                <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                    School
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

    const filteredDeviceList = useMemo(() => {
        return deviceList.filter((item) => {
            const matchType =
                filters.class === "All Types" ||
                item.reader_for === filters.class; // item.device_type OR item.reader_for

            const matchSearch =
                searchQuery.trim() === "" ||
                item.reader_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.location || "").toLowerCase().includes(searchQuery.toLowerCase());

            return matchType && matchSearch;
        });
    }, [deviceList, filters, searchQuery]);



    return (
        <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-6">

            {/* ====================== HEADER ====================== */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                <div className="flex items-center justify-between flex-col sm:flex-row p-5 border-b border-gray-200 gap-3">
                    <h2 className="text-xl font-semibold text-gray-900 tracking-tight">
                        Device Firmware Update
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

                {/* ====================== FILTER SECTION ====================== */}
                <div className="p-5 bg-[#F9FBFF] border-b border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Filters</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        <FormField id="device_type" label="Device Type">
                            <SelectInput
                                name="device_type"
                                id="device_type"
                                value={filters.class}
                                onChange={(e) => handleFilterChange("class", e.target.value)}
                                options={[
                                    { label: "All Types", value: "All Types" },
                                    ...deviceType.map((x) => ({
                                        label: x,
                                        value: x
                                    }))
                                ]}
                                className="!bg-white"
                            />
                        </FormField>

                        <FormField id="firmware" label="Firmware Version">
                            <SelectInput
                                name="firmware"
                                id="firmware"
                                value={selectedFirmwareId}
                                onChange={(e) => setSelectedFirmwareId(Number(e.target.value))}
                                options={[
                                    { label: "Select Firmware", value: "", disabled: true },

                                    // ...deviceDropdown.filter((x) => x.type === filters.class || filters.class === "All Types").map((x) => ({
                                    //     label: `${x.file_name}`,
                                    //     value: x.id
                                    // }))
                                    ...deviceDropdown.map((x) => ({
                                        label: `${x.file_name}`,
                                        value: x.id
                                    }))
                                ]}
                            />

                        </FormField>
                    </div>

                    <div className="flex justify-end mt-4">
                        <Button
                            onClick={clearAllFilters}
                            bgColor="bg-gray-100"
                            textColor="text-gray-700"
                            className="!px-4 !py-1"
                        >
                            Clear Filters
                        </Button>
                    </div>
                </div>

                {/* ====================== DEVICE LIST ====================== */}
                <div className="p-5">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">
                        Select Devices to Update
                    </h3>

                    <div className="rounded-lg border-gray-200 bg-white">
                        {filteredDeviceList.map((item) => (
                            <div
                                key={item.rf_reader_id}
                                className="flex justify-between items-center py-3 border-b border-gray-200 last:border-0"
                            >
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        id={`device-${item.rf_reader_id}`}
                                        checked={currentSelectedStudent.includes(item.rf_reader_id)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setCurrentSelectedStudent(prev => [...prev, item.rf_reader_id]);
                                            } else {
                                                setCurrentSelectedStudent(prev =>
                                                    prev.filter(id => id !== item.rf_reader_id)
                                                );
                                            }
                                        }}
                                    />

                                    <div>
                                        <p className="font-medium text-gray-900">{item.reader_name}</p>
                                        <p className="text-xs text-gray-500">{item.location || 'Unknown'}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    {/* {getDeviceTypeBadge(item.device_type)} */}
                                    <span className="text-sm text-gray-600">
                                        RF reader Id : {item.rf_reader_id}
                                    </span>
                                    {getTypeBadge(item.reader_for)}
                                </div>
                            </div>
                        ))}
                    </div>

                    <Button
                        onClick={() => handleSaveBus()}
                        className="!px-6 !py-2 mt-5 w-fit mx-auto"
                        disabled={false}
                    >
                        Push Firmware Update
                    </Button>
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