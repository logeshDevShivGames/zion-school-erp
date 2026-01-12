"use client";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { IoIosWarning } from "react-icons/io";
import { FaBus } from "react-icons/fa";
import { HiMiniUserGroup } from "react-icons/hi2";
import { MdOutlineAccessTimeFilled } from "react-icons/md";
import { MapPin, Plus, Eye, Share2, Settings } from "lucide-react";
import { PiKeyboardFill } from "react-icons/pi";
import { BiSolidBusSchool } from "react-icons/bi";
import AddBusModal from "@/widgets/AddBusModal";
import OpenStreetMap from "@/components/OpenStreetMap";
import { get, post } from "@/lib/apiClient";
import toast from "react-hot-toast";
import SocketComponent from "@/socket/SocketComponent";
import { useRouter } from "next/navigation";
import { Edit, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { letterColorMap } from "@/constants/letterColorMap";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import SelectInput from "@/components/ui/SelectInput";

const status = [
  { name: "Offline", value: "offline" },
  { name: "Online", value: "online" },
];

const Page = () => {
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    search: "",
    transport_mode: "All Transport Mode",
    status: "All Status",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [buses, setBuses] = useState([]);
  const [busList, setBusList] = useState([]);
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [transport, setTransport] = useState([]);
  const [onlineBus, setOnlineBus] = useState([
    // { busId: "1", status: "online" },
    // { busId: "2", status: "online" },
    // { busId: "3", status: "online" },
  ]);
  // const [paginatedTransport, setPaginatedTransport] = useState([]);
  const [currentSelectedTransport, setCurrentSelectedTransport] = useState({});
  const [latestGps, setLatestGps] = useState(null);
  const transportDriverMode = useSelector(
    (state) => state.common.transportDriverMode
  );
  const [busStatusMap, setBusStatusMap] = useState({});

  useEffect(() => {
    getTransport();
    // getOnlineBus();
  }, []);

  async function getTransport() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("api/transport/read-all-transport");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        const getInitials = (name) => {
          if (!name) return "";
          const parts = name.trim().split(" ");
          const initials = parts[0]?.[0] || "";
          const secondInitial = parts[1]?.[0] || "";
          return (initials + secondInitial).toUpperCase();
        };

        const getBgColorFromInitial = (name) => {
          const initial = name?.trim()?.charAt(0)?.toUpperCase();
          return letterColorMap[initial] || "bg-gray-500";
        };

        const enrichedPaginated = result.map((item) => ({
          ...item,
          initials: getInitials(item.driver_name),
          bgColor: getBgColorFromInitial(item.driver_name),
        }));
        setTransport(enrichedPaginated);
      } else {
        throw new Error("Login response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching transport:", err);
    }
  }

  const filteredTransport = useMemo(() => {
    const filtered = transport.filter((s) => {
      const matchTransportMode =
        filters.transport_mode === "All Transport Mode" ||
        s.transport_mode === filters.transport_mode;

      const matStatus =
        filters.status === "All Status" ||
        (busStatusMap[s.transport_id] || "offline") === filters.status;

      const matchSearch =
        filters?.search.trim() === "" ||
        String(s.driver_name || "")
          .toLowerCase()
          .includes(filters?.search.toLowerCase()) ||
        String(s.vehicle_number || "")
          .toLowerCase()
          .includes(filters?.search.toLowerCase());

      return matchTransportMode && matchSearch && matStatus;
    });

    return filtered;
  }, [filters, transport]);

  const totalPages = Math.ceil(filteredTransport.length / perPage);

  const paginatedTransport = filteredTransport.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  async function getOnlineBus() {
    dispatch(setIsLoader(true));
    try {
      const response = await get("api/iot/buses/online");
      dispatch(setIsLoader(false));

      if (response) {
        // const result = response.result;
        setOnlineBus(response);
      } else {
        throw new Error("OnlineBus response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching bus:", err);
    }
  }

  // useEffect(() => {
  //    console.log(transport, paginatedTransport);
  // }, [transport, paginatedTransport]);

  const handleSaveBus = (bus) => {
    getTransport();
  };

  const busCardData = [
    {
      id: 1,
      busInfo: "Bus #7 - Route: North Campus",
      driverInfo: "Rajesh Kumar • +91 98765 43210",
      student: "45",
    },
    {
      id: 2,
      busInfo: "Bus #8 - Route: North Campus",
      driverInfo: "Sai Kumar • +91 98765 43210",
      student: "55",
    },
    {
      id: 3,
      busInfo: "Bus #9 - Route: North Campus",
      driverInfo: "Praveen Kumar • +91 98765 43210",
      student: "65",
    },
    {
      id: 4,
      busInfo: "Bus #10 - Route: North Campus",
      driverInfo: "Logesh Kumar • +91 98765 43210",
      student: "75",
    },
  ];

  const handleNavigate = (bus) => {
    if (!bus?.deviceId) return;
    const busData = encodeURIComponent(JSON.stringify(bus));
    router.push(`/dashboard/transport/bus-info?bus=${busData}`);
  };

  const handleNavigate1 = (bus) => {
    console.log(bus);
    if (!bus?.transport_id) return;
    const busData = encodeURIComponent(JSON.stringify(bus));
    router.push(`/dashboard/transport/bus-info?bus=${busData}`);
  };

  const handleTransportDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete transport "${
        data?.vehicle_number || data?.transport_id
      }"?`
    );

    if (!confirmDelete) return;
    try {
      await getTransportDelete(data?.transport_id);
      await getTransport();
    } catch (error) {
      console.error("Error deleting transport:", error);
    }
  };

  async function getTransportDelete(data) {
    try {
      const response = await post("api/transport/delete-transport", {
        transport_id: data,
      });

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        toast.success(response?.message);
      } else {
        toast.success(response?.message);

        throw new Error("Login response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching transport:", err);
    }
  }

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters({
      search: "",
      transport_mode: "All Transport Mode",
      status: "All Status",
    });
    setCurrentPage(1);
  };

  const handleEditTransport = (data) => {
    setCurrentSelectedTransport(data);
    setIsModalOpen(true);
  };

  const getModeType = (data) => {
    if (data === "Van") {
      return (
        <span className="px-3 py-1 rounded-full bg-green-100 text-green-800">
          Van
        </span>
      );
    } else if (data === "Bus") {
      return (
        <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800">
          Bus
        </span>
      );
    }
    return (
      <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-800">
        {data}
      </span>
    );
  };

  const handleGpsUpdate = useCallback((gpsData) => {
    // console.log("Live GPS data:", gpsData);
    // console.log("gps");
    setBusList((prev) => [...prev, gpsData]);
    setLatestGps({ ...gpsData });
  }, []);

  const handleSnapshotUpdate = useCallback((snapshotData) => {
    console.log(
      "Live Snapshot data:",
      snapshotData,
      new Date().toTimeString().split(" ")[0] +
        "." +
        String(new Date().getMilliseconds()).padStart(3, "0")
    );

    // Convert array to map for quick lookup
    const statusMap = {};
    snapshotData.forEach((bus) => {
      if (bus?.bus?.transport_id) {
        statusMap[bus.bus.transport_id] = bus.status; // ✅ store status by transport_id
      }
    });

    setBusStatusMap(statusMap);
    setOnlineBus(snapshotData);
  }, []);

  const onlineCount = onlineBus.filter((t) => t.status === "online").length;

  return (
    <div className="flex w-full h-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        <StatsCard
          title={"Total Transports"}
          value={transport.length || 0}
          icon={<FaBus size={25} color="rgba(5,150,105)" />}
          iconColor="text-[rgba(5,150,105)]"
          iconBg={"bg-[rgba(220,252,231)]"}
          change={"Currently running"}
          changeColor="text-[rgba(5,150,105)]"
        />
        <StatsCard
          title={"Active Transports"}
          value={onlineCount || 0}
          icon={<HiMiniUserGroup size={25} color="text-blue-600" />}
          iconColor={"text-blue-600"}
          iconBg={"bg-[rgba(219,234,254)]"}
          change={"Daily average"}
          changeColor="text-blue-600"
        />
        <StatsCard
          title={"Delayed Buses"}
          value={"0"}
          icon={<MdOutlineAccessTimeFilled size={25} color="rgba(202,138,4)" />}
          iconColor="text-yellow-600"
          iconBg="bg-yellow-100"
          change={"Need attention"}
          changeColor="text-yellow-600"
        />
        <StatsCard
          title={"Maintenance"}
          value={"0"}
          icon={<IoIosWarning size={25} color="rgba(220,38,38)" />}
          iconColor="text-[rgba(220,38,38)]"
          iconBg="bg-[rgba(254,226,256)]"
          change={"Under service"}
          changeColor="text-[rgba(220,38,38)]"
        />
      </div>

      <div className="bg-white rounded-xl p-4 mt-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
          <Button
            onClick={clearAllFilters}
            textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
            bgColor="bg-transparent">
            Clear All
          </Button>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-4">
          {/* Search */}

          <FormField id={"search"} label="Search">
            <TextInput
              id="search"
              value={filters?.search || ""}
              placeholder="e.g. Name or Vehicle no"
              onChange={(e) => {
                handleFilterChange("search", e.target.value);
                setCurrentPage(1);
              }}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          {/* Class Filter */}
          <FormField id={"transport_mode"} label="Transport Mode">
            <SelectInput
              name="transport_mode"
              id="transport_mode"
              value={filters?.transport_mode || ""}
              onChange={(e) =>
                handleFilterChange("transport_mode", e.target.value)
              }
              options={[
                {
                  label: "All Transport Mode",
                  value: "All Transport Mode",
                },
                ...transportDriverMode.map((x) => ({
                  label: x.mode_name,
                  value: x.mode_name,
                })),
              ]}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          <FormField id={"status"} label="Status">
            <SelectInput
              name="status"
              id="status"
              value={filters?.status || ""}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              options={[
                {
                  label: "All Status",
                  value: "All Status",
                },
                ...status.map((x) => ({
                  label: x.name,
                  value: x.value,
                })),
              ]}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>
        </div>
      </div>

      <div className="w-full mt-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Transport List ({transport.length})
            </h2>
            <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
              <Button onClick={() => setIsModalOpen(true)}>
                <Plus className="w-4 h-4" />
                Add Transport
              </Button>

              <div>
                Showing {(currentPage - 1) * perPage + 1}-
                {Math.min(currentPage * perPage, transport?.length)} of{" "}
                {transport?.length}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-4 py-5  text-xs font-medium text-gray-500 uppercase">
                    Driver Name
                  </th>
                  <th className="px-4 py-5  text-xs font-medium text-gray-500 uppercase">
                    Vehicle Number
                  </th>
                  <th className="px-4 py-5 text-xs font-medium text-gray-500 uppercase">
                    transport Mode
                  </th>

                  <th className="px-4 py-5 text-xs font-medium text-gray-500 uppercase">
                    status
                  </th>

                  <th className="px-4 py-5 text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y text-left divide-gray-200">
                {paginatedTransport.map((transportData) => (
                  <tr
                    key={transportData.transport_id}
                    className="hover:bg-gray-50">
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {/* Fixed width container to keep alignment consistent */}
                      <div className="flex items-center">
                        {" "}
                        {/* or w-56/w-60 depending on your content */}
                        <div
                          className={`w-10 h-10 rounded-full ${transportData.bgColor} flex items-center justify-center text-white text-sm font-semibold mr-3`}>
                          {transportData.initials}
                        </div>
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {transportData.driver_name}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {transportData.vehicle_number}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {getModeType(transportData.transport_mode)}
                    </td>

                    <td className="px-4 py-4 text-sm">
                      {busStatusMap[transportData.transport_id] ? (
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            busStatusMap[transportData.transport_id] ===
                            "online"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                          {busStatusMap[
                            transportData.transport_id
                          ].toUpperCase()}
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          OFFLINE
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-start space-x-2">
                        <Button
                          onClick={() => handleNavigate1(transportData)}
                          textColor="text-blue-600"
                          bgColor="bg-transparent"
                          className="!p-1 hover:bg-blue-50 rounded">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleEditTransport(transportData)}
                          textColor="text-gray-600"
                          bgColor="bg-transparent"
                          className="!p-1  hover:bg-gray-100 rounded">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          onClick={() => handleTransportDelete(transportData)}
                          bgColor="bg-transparent"
                          textColor="text-red-600"
                          className="!p-1  hover:bg-red-50 rounded">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

                {paginatedTransport.length === 0 && (
                  <tr>
                    <td colSpan={9} className="text-center py-6 text-gray-500">
                      No transport found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <div className="flex items-center">
              <select
                value={perPage}
                onChange={(e) => setPerPage(Number(e.target.value))}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm pr-8">
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 text-sm text-gray-600 bg-gray-200 hover:bg-gray-100 rounded disabled:opacity-50">
                Previous
              </button>

              {/* {[...Array(totalPages)].map((_, i) => ( */}
              <button
                // key={i}
                // onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 text-sm rounded ${
                  // currentPage === i + 1
                  // ?
                  "bg-blue-600 text-white"
                  // : "text-gray-600 hover:bg-gray-100"
                }`}>
                {currentPage}
              </button>
              {/* ))} */}

              <button
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="px-3 py-1 text-sm text-gray-800 bg-gray-200 hover:bg-gray-100 rounded disabled:opacity-50">
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
      <SocketComponent
        onGpsUpdate={handleGpsUpdate}
        onSnapshotUpdate={handleSnapshotUpdate}
      />

      {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <SocketComponent
          onGpsUpdate={handleGpsUpdate}
          onSnapshotUpdate={handleSnapshotUpdate}
        />
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Live Bus Locations
              </h2>
              <div className="flex items-center gap-3"></div>
            </div>

            <OpenStreetMap data={onlineBus} gpsData={latestGps} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 ">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Bus Status</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
              <div>
                <div className="font-semibold text-green-800">On Time</div>
                <div className="text-sm text-green-600">10 buses</div>
              </div>
              <div className="text-2xl font-bold text-green-600">83%</div>
            </div>

            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
              <div>
                <div className="font-semibold text-yellow-800">Delayed</div>
                <div className="text-sm text-yellow-600">2 buses</div>
              </div>
              <div className="text-2xl font-bold text-yellow-600">17%</div>
            </div>

            <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
              <div>
                <div className="font-semibold text-red-800">Maintenance</div>
                <div className="text-sm text-red-600">1 bus</div>
              </div>
              <div className="text-2xl font-bold text-red-600">7%</div>
            </div>
          </div>
        </div>
      </div> */}

      {/* <div className="my-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Online Bus Tracking{" "}
          </h2>
        </div>
        {Array.isArray(onlineBus) &&
          onlineBus
            .filter((bus) => bus?.status === "online")
            .map((bus, index) => (
              <div
                className={"bg-green-50 border-green-200 rounded-lg p-4 mb-4"}
                onClick={() => handleNavigate(bus)}
                key={bus.deviceId}
              >
                <div className="flex items-center justify-between gap-8 flex-col md:flex-row">
                  <div className="flex items-center gap-4">
                    <div
                      className={
                        "w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center"
                      }
                    >
                      <BiSolidBusSchool className="w-6 h-6 text-white" />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1 flex gap-4">
                        <span>{bus?.bus?.display_name}</span>
                        <span>{bus?.bus?.vehicle_number}</span>
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <span
                          className={
                            "px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded"
                          }
                        >
                          {"ONLINE"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                        <PiKeyboardFill className="w-5 h-5" />
                        {bus.deviceId}
                      </div>
                      
                    </div>

                    <div className="flex gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg">
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

        {Array.isArray(onlineBus) &&
          onlineBus.filter((bus) => bus?.status === "online").length === 0 && (
            <div colSpan={9} className="text-center py-6 text-gray-500">
              No online buses found.
            </div>
          )}
      </div> */}

      {isModalOpen && (
        <AddBusModal
          isOpen={isModalOpen}
          transportDetail={currentSelectedTransport}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelectedTransport({});
          }}
          onSave={handleSaveBus}
        />
      )}
    </div>
  );
};

export default Page;
