"use client";
import React, { useEffect, useState, useMemo } from "react";
import {
  Bus,
  Clock,
  Users,
  MapPin,
  UserCheck,
  Search,
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Calendar,
  Filter,
  RefreshCw,
  ChevronRight,
} from "lucide-react";
import { post } from "@/lib/apiClient";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import toast from "react-hot-toast";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import SelectInput from "@/components/ui/SelectInput";
import Button from "@/components/ui/Button";
import Pagination from "@/components/Pagination";
import { useRouter } from "next/navigation";

const dummyList = [
  {
    id: "SCH-1001",
    busNumber: "TS-101",
    routeName: "North City Route",
    driverId: "DRV-101",
    driverName: "Rajesh Kumar",
    departureTime: "07:30",
    arrivalTime: "08:45",
    date: new Date().toISOString().split("T")[0],
    status: "scheduled",
    capacity: 40,
    occupiedSeats: 32,
    stops: ["School Gate", "Central Plaza", "Green Park", "City Mall"],
    driverContact: "+91 9876543210",
  },
  {
    id: "SCH-1002",
    busNumber: "TS-102",
    routeName: "South City Route",
    driverId: "DRV-102",
    driverName: "Mohan Singh",
    departureTime: "08:00",
    arrivalTime: "09:15",
    date: new Date().toISOString().split("T")[0],
    status: "departed",
    capacity: 45,
    occupiedSeats: 45,
    stops: ["Main Terminal", "Airport Road", "Tech Park", "Business Center"],
    driverContact: "+91 9876543211",
  },
  {
    id: "SCH-1003",
    busNumber: "TS-103",
    routeName: "East City Route",
    driverId: "DRV-103",
    driverName: "Suresh Patel",
    departureTime: "07:45",
    arrivalTime: "09:00",
    date: new Date().toISOString().split("T")[0],
    status: "arrived",
    capacity: 50,
    occupiedSeats: 42,
    stops: ["Old City", "Heritage Site", "Market Street", "Station Road"],
    driverContact: "+91 9876543212",
  },
  {
    id: "SCH-1004",
    busNumber: "TS-104",
    routeName: "West City Route",
    driverId: "DRV-104",
    driverName: "Amit Sharma",
    departureTime: "08:15",
    arrivalTime: "09:30",
    date: new Date().toISOString().split("T")[0],
    status: "delayed",
    capacity: 40,
    occupiedSeats: 38,
    stops: ["Suburb A", "Suburb B", "Suburb C", "Downtown"],
    driverContact: "+91 9876543213",
  },
  {
    id: "SCH-1005",
    busNumber: "TS-105",
    routeName: "Central Route",
    driverId: "DRV-105",
    driverName: "Vikram Yadav",
    departureTime: "08:30",
    arrivalTime: "09:45",
    date: new Date().toISOString().split("T")[0],
    status: "scheduled",
    capacity: 60,
    occupiedSeats: 55,
    stops: ["East Gate", "Sports Complex", "Library", "Hospital"],
    driverContact: "+91 9876543214",
  },
  {
    id: "SCH-1006",
    busNumber: "TS-201",
    routeName: "Express Route",
    driverId: "DRV-106",
    driverName: "Sanjay Gupta",
    departureTime: "07:00",
    arrivalTime: "07:45",
    date: new Date().toISOString().split("T")[0],
    status: "cancelled",
    capacity: 45,
    occupiedSeats: 0,
    stops: ["Express Stop 1", "Express Stop 2", "Express Stop 3"],
    driverContact: "+91 9876543215",
  },
  {
    id: "SCH-1007",
    busNumber: "TS-202",
    routeName: "Suburban Route",
    driverId: "DRV-107",
    driverName: "Ramesh Jain",
    departureTime: "09:00",
    arrivalTime: "10:30",
    date: new Date().toISOString().split("T")[0],
    status: "scheduled",
    capacity: 50,
    occupiedSeats: 35,
    stops: ["Village A", "Village B", "Village C", "Town Center"],
    driverContact: "+91 9876543216",
  },
  {
    id: "SCH-1008",
    busNumber: "TS-203",
    routeName: "International Route",
    driverId: "DRV-108",
    driverName: "Deepak Verma",
    departureTime: "10:00",
    arrivalTime: "11:30",
    date: new Date().toISOString().split("T")[0],
    status: "departed",
    capacity: 40,
    occupiedSeats: 40,
    stops: [
      "International Airport",
      "Embassy Area",
      "Five Star Hotel",
      "Convention Center",
    ],
    driverContact: "+91 9876543217",
  },
  {
    id: "SCH-1009",
    busNumber: "TS-101",
    routeName: "North City Route",
    driverId: "DRV-109",
    driverName: "Anil Kapoor",
    departureTime: "12:30",
    arrivalTime: "13:45",
    date: new Date().toISOString().split("T")[0],
    status: "scheduled",
    capacity: 40,
    occupiedSeats: 25,
    stops: ["School Gate", "Central Plaza", "Green Park", "City Mall"],
    driverContact: "+91 9876543218",
  },
  {
    id: "SCH-1010",
    busNumber: "TS-102",
    routeName: "South City Route",
    driverId: "DRV-110",
    driverName: "Sunil Gavaskar",
    departureTime: "14:00",
    arrivalTime: "15:15",
    date: new Date().toISOString().split("T")[0],
    status: "scheduled",
    capacity: 45,
    occupiedSeats: 30,
    stops: ["Main Terminal", "Airport Road", "Tech Park", "Business Center"],
    driverContact: "+91 9876543219",
  },
  {
    id: "SCH-1011",
    busNumber: "TS-103",
    routeName: "East City Route",
    driverId: "DRV-111",
    driverName: "Rahul Dravid",
    departureTime: "15:30",
    arrivalTime: "16:45",
    date: new Date().toISOString().split("T")[0],
    status: "scheduled",
    capacity: 50,
    occupiedSeats: 20,
    stops: ["Old City", "Heritage Site", "Market Street", "Station Road"],
    driverContact: "+91 9876543220",
  },
  {
    id: "SCH-1012",
    busNumber: "TS-104",
    routeName: "West City Route",
    driverId: "DRV-112",
    driverName: "Sachin Tendulkar",
    departureTime: "16:00",
    arrivalTime: "17:15",
    date: new Date().toISOString().split("T")[0],
    status: "scheduled",
    capacity: 40,
    occupiedSeats: 15,
    stops: ["Suburb A", "Suburb B", "Suburb C", "Downtown"],
    driverContact: "+91 9876543221",
  },
];

const Page = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [schedules, setSchedules] = useState(dummyList);

  const [filters, setFilters] = useState({
    date: new Date().toISOString().split("T")[0],
    status: "all",
    route: "all",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    getScheduleDetails();
  }, []);

  async function getScheduleDetails() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/transport/schedules", {
        date: filters.date,
      });
      dispatch(setIsLoader(false));

      if (response.status) {
        setSchedules(response.data || []);
      } else {
        throw new Error("Schedule response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Error fetching schedules:", err);
      toast.error("Failed to fetch schedules");
    }
  }

  const handleEditSchedule = (data) => {
    router.push(`/dashboard/transport/schedule/edit?id=${data.id}`);
  };

  const handleViewSchedule = (data) => {
    router.push(`/dashboard/transport/schedule/${data.id}`);
  };

  const handleAddSchedule = () => {
    router.push("/dashboard/transport/schedule/create");
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters({
      date: new Date().toISOString().split("T")[0],
      status: "all",
      route: "all",
    });
    setSearchQuery("");
    setCurrentPage(1);
  };

  const getRouteOptions = () => {
    const routes = [...new Set(schedules.map((s) => s.routeName))];
    return routes.map((route) => ({ value: route, label: route }));
  };

  const filteredSchedules = useMemo(() => {
    const filtered = schedules.filter((schedule) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        String(schedule.busNumber || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(schedule.routeName || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(schedule.driverName || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchStatus =
        filters.status === "all" || schedule.status === filters.status;

      const matchRoute =
        filters.route === "all" || schedule.routeName === filters.route;

      const matchDate = schedule.date === filters.date;

      return matchSearch && matchStatus && matchRoute && matchDate;
    });

    return filtered;
  }, [schedules, filters, searchQuery]);

  const totalPages = Math.ceil(filteredSchedules.length / perPage);

  const paginatedSchedules = filteredSchedules.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getStatusBadge = (status) => {
    const config = {
      scheduled: "bg-blue-100 text-blue-800 border-blue-200",
      departed: "bg-green-100 text-green-800 border-green-200",
      arrived: "bg-emerald-100 text-emerald-800 border-emerald-200",
      delayed: "bg-yellow-100 text-yellow-800 border-yellow-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
    };

    return (
      <span
        className={`px-3 py-1 text-xs font-medium rounded-full border ${
          config[status] || "bg-gray-100 text-gray-800"
        }`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </span>
    );
  };

  const formatTime = (time) => {
    if (!time) return "--:--";
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const handleDeleteSchedule = async (data) => {
    if (
      !confirm(
        `Are you sure you want to delete schedule for Bus ${data.busNumber}?`
      )
    )
      return;

    try {
      dispatch(setIsLoader(true));
      const response = await post("/api/transport/delete-schedule", {
        scheduleId: data.id,
      });

      if (response.status) {
        toast.success(response?.message || "Schedule deleted successfully");
        getScheduleDetails();
      } else {
        toast.error(response?.message || "Failed to delete schedule");
      }
    } catch (err) {
      toast.error("Error deleting schedule");
      console.error("Error deleting schedule:", err);
    } finally {
      dispatch(setIsLoader(false));
    }
  };

  return (
    <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-[10px] ">
      {/* Filters Section */}
      <div className="bg-white rounded-xl p-4 mb-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
          <div className="flex items-center gap-3">
            <Button
              onClick={clearAllFilters}
              textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
              bgColor="bg-transparent">
              Clear All
            </Button>
            {/* <Button
              onClick={getScheduleDetails}
              className="flex items-center gap-2"
              bgColor="bg-gray-100"
              textColor="text-gray-700">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button> */}
          </div>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-4 mb-4">
          {/* Search */}
          <FormField id="search" label="Search">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <TextInput
                id="search"
                value={searchQuery}
                placeholder="Search bus, route, or driver..."
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="!bg-[#f9fafb] !border-gray-300 pl-10"
              />
            </div>
          </FormField>
          {/* Date Filter */}
          <FormField id="date" label="Date">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <TextInput
                id="date"
                type="date"
                value={filters.date}
                onChange={(e) => handleFilterChange("date", e.target.value)}
                className="!bg-[#f9fafb] !border-gray-300 pl-10"
              />
            </div>
          </FormField>

          {/* Status Filter */}
          <FormField id="status" label="Status">
            <SelectInput
              id="status"
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              options={[
                { value: "all", label: "All Status" },
                { value: "scheduled", label: "Scheduled" },
                { value: "departed", label: "Departed" },
                { value: "arrived", label: "Arrived" },
                { value: "delayed", label: "Delayed" },
                { value: "cancelled", label: "Cancelled" },
              ]}
              className="!bg-[#f9fafb] !border-gray-300"
            />
          </FormField>

          {/* Route Filter */}
          <FormField id="route" label="Route">
            <SelectInput
              id="route"
              value={filters.route}
              onChange={(e) => handleFilterChange("route", e.target.value)}
              options={[
                { value: "all", label: "All Routes" },
                ...getRouteOptions(),
              ]}
              className="!bg-[#f9fafb] !border-gray-300"
            />
          </FormField>
        </div>
      </div>

      {/* --- Schedules Table --- */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Bus Schedules ({filteredSchedules.length})
          </h2>
          <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
            <Button onClick={handleAddSchedule}>
              <Plus className="w-4 h-4" />
              Add Schedule
            </Button>

            <div>
              Showing {(currentPage - 1) * perPage + 1}-
              {Math.min(currentPage * perPage, filteredSchedules.length)} of{" "}
              {filteredSchedules.length}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bus & Route
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Schedule Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Driver
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Capacity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedSchedules.map((schedule) => (
                <tr
                  key={schedule.id}
                  className="hover:bg-blue-50/30 transition-colors">
                  {/* Bus & Route */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-400 to-blue-800 flex items-center justify-center mr-3">
                        <Bus className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          Bus {schedule.busNumber}
                        </div>
                        <div className="text-sm text-gray-600">
                          {schedule.routeName}
                        </div>
                        <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" />
                          {schedule.stops?.length || 0} stops
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Schedule Time */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {formatTime(schedule.departureTime)}
                        </div>
                        <div className="text-xs text-gray-500">
                          to {formatTime(schedule.arrivalTime)}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Driver */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {schedule.driverName || "Not assigned"}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Capacity */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {schedule.occupiedSeats}/{schedule.capacity}
                        </div>
                        <div className="w-24 bg-gray-200 rounded-full h-1.5 mt-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              (schedule.occupiedSeats / schedule.capacity) *
                                100 <
                              50
                                ? "bg-green-500"
                                : (schedule.occupiedSeats / schedule.capacity) *
                                    100 <
                                  80
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                            style={{
                              width: `${
                                (schedule.occupiedSeats / schedule.capacity) *
                                100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(schedule.status)}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={() => handleViewSchedule(schedule)}
                        textColor="text-blue-600 hover:text-blue-800"
                        bgColor="bg-transparent"
                        className="!p-1 hover:bg-blue-50 rounded"
                        title="View Details">
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleEditSchedule(schedule)}
                        textColor="text-gray-600 hover:text-gray-800"
                        bgColor="bg-transparent"
                        className="!p-1 hover:bg-gray-100 rounded"
                        title="Edit Schedule">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleDeleteSchedule(schedule)}
                        bgColor="bg-transparent"
                        textColor="text-red-600 hover:text-red-800"
                        className="!p-1 hover:bg-red-50 rounded"
                        title="Delete Schedule">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedSchedules.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    <Bus className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-lg font-medium text-gray-900">
                      No schedules found
                    </p>
                    <p className="text-sm text-gray-600 mb-4">
                      Try adjusting your filters or add a new schedule
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="border-t border-gray-200">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            perPage={perPage}
            setPerPage={setPerPage}
          />
        </div>
      </div>
    </div>
  );
};

export default Page;
