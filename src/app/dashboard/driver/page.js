"use client";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { IoIosWarning } from "react-icons/io";
import { FaBus } from "react-icons/fa";
import { HiMiniUserGroup } from "react-icons/hi2";
import { MdOutlineAccessTimeFilled } from "react-icons/md";
import { MapPin, Plus, Eye, Share2, Settings } from "lucide-react";
import AddBusModal from "@/widgets/AddBusModal";
import OpenStreetMap from "@/components/OpenStreetMap";
import { get, post } from "@/lib/apiClient";
import toast from "react-hot-toast";
import SocketComponent from "@/socket/SocketComponent";
import { useRouter } from "next/navigation";
import { Edit, Trash2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { letterColorMap } from "@/constants/letterColorMap";
import AddDriver from "@/widgets/AddDriver";
import StudentDetailsDrawer from "@/components/IndividualDetailsDrawer/IndividualDetailsDrawer";
import IndividualDetailsDrawer from "@/components/IndividualDetailsDrawer/IndividualDetailsDrawer";
import { MdOutlineEmojiPeople } from "react-icons/md";
import { FaUserTie } from "react-icons/fa";
import Pagination from "@/components/Pagination";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import SelectInput from "@/components/ui/SelectInput";
import Button from "@/components/ui/Button";

const roles = [
  { name: "Manager", value: "manager" },
  { name: "Driver", value: "driver" },
  { name: "Attender", value: "attender" },
];

const Page = () => {
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    roles: "All",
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
  const [totalPages, setTotalPages] = useState(0);
  const [paginatedTransport, setPaginatedTransport] = useState([]);
  const [currentSelectedTransport, setCurrentSelectedTransport] = useState({});
  const [latestGps, setLatestGps] = useState(null);

  const [selectedDriver, setSelectedDriver] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getDriver();
    // getOnlineBus();
  }, []);

  async function getDriver() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("api/driver/read-all-driver");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        console.log(result);
        setTransport(result);
      } else {
        throw new Error("Login response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching transport:", err);
    }
  }

  const handleSaveBus = (bus) => {
    getDriver();
  };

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

  const filteredDriver = useMemo(() => {
    if (!Array.isArray(transport)) return [];

    return transport.filter((s) => {
      const matchRole =
        filters.roles === "All" ||
        s.driver_type?.toLowerCase() === filters.roles?.toLowerCase();

      const matchSearch =
        searchQuery.trim() === "" ||
        String(s.name || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(s.admission_no || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchRole && matchSearch;
    });
  }, [filters, transport, searchQuery]);

  // 2. Paginate on filtered data
  useEffect(() => {
    if (!Array.isArray(filteredDriver)) return;

    const total = Math.ceil(filteredDriver.length / perPage) || 1;
    setTotalPages(total);

    if (currentPage > total) {
      setCurrentPage(1);
      return;
    }

    const start = (currentPage - 1) * perPage;
    const end = start + perPage;
    const paginated = filteredDriver.slice(start, end);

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

    const enrichedPaginated = paginated.map((item) => ({
      ...item,
      initials: getInitials(item.name),
      bgColor: getBgColorFromInitial(item.name),
    }));

    setPaginatedTransport(enrichedPaginated);
  }, [filteredDriver, currentPage, perPage]);

  const handleTransportDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete driver "${
        data?.driver_name || data?.driver_id
      }"?`
    );

    if (!confirmDelete) return;
    try {
      await getTransportDelete(data?.driver_id);
      await getDriver();
    } catch (error) {
      console.error("Error deleting transport:", error);
    }
  };

  async function getTransportDelete(data) {
    try {
      const response = await post("api/driver/delete-driver", {
        driver_id: data,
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

  const handleEditTransport = (data) => {
    console.log("hi");
    setCurrentSelectedTransport(data);
    setIsModalOpen(true);
  };

  const getDriverType = (data) => {
    if (data === "driver") {
      return (
        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
          Driver
        </span>
      );
    } else if (data === "attender") {
      return (
        <span className="px-3 py-1 rounded-full bg-yellow-200 text-yellow-950">
          Attender
        </span>
      );
    } else if (data === "manager") {
      return (
        <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800">
          Manager
        </span>
      );
    }
    return (
      <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-800">
        {data}
      </span>
    );
  };

  const getModeType = (data) => {
    if (data === 1) {
      return (
        <span className="px-3 py-1 rounded-full bg-green-100 text-green-800">
          Active
        </span>
      );
    } else if (data === 0) {
      return (
        <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800">
          Inactive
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
    setOnlineBus(snapshotData);
  }, []);

  const driverCount = transport.filter(
    (t) => t.driver_type === "driver"
  ).length;
  const attenderCount = transport.filter(
    (t) => t.driver_type === "attender"
  ).length;
  const managerCount = transport.filter(
    (t) => t.driver_type === "manager"
  ).length;
  const handleCloseDrawer = () => {
    setSelectedDriver(null);
    setIsDrawerOpen(false);
  };

  const handleOpenDrawer = (driver) => {
    let obj = {
      heading: "Driver Details",
      photo_url: driver?.photo_url,
      details: {
        NAME: driver?.name,
        "PHONE NUMBER": driver?.phone_number,
        TYPE: driver?.driver_type,
        RFID: driver?.rfid_card_number,
        STATUS: driver?.status ? "ACTIVE" : "INACTIVE",
      },
    };
    console.log("obj", obj);
    setSelectedDriver(obj);
    setIsDrawerOpen(true);
  };

  const clearAllFilters = () => {
    setFilters({ roles: "All" });
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({ ...prev, [filterType]: value }));
    setCurrentPage(1);
  };

  return (
    <div className="flex w-full h-full flex-col mx-auto bg-[#F5F8FF] pb-[10px] ">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        <StatsCard
          title={"Transport Staff"}
          value={transport.length || 0}
          icon={<FaBus size={25} color="rgba(5,150,105)" />}
          iconColor="text-[rgba(5,150,105)]"
          iconBg={"bg-[rgba(220,252,231)]"}
          // change={"Currently running"}
          changeColor="text-[rgba(5,150,105)]"
        />
        <StatsCard
          title={"Drivers"}
          value={driverCount || 0}
          icon={<HiMiniUserGroup size={25} color="text-blue-600" />}
          iconColor={"text-blue-600"}
          iconBg={"bg-[rgba(219,234,254)]"}
          // change={"Daily average"}
          changeColor="text-blue-600"
        />
        <StatsCard
          title={"Attenders"}
          value={attenderCount || 0}
          icon={<MdOutlineEmojiPeople size={25} color="rgba(202,138,4)" />}
          iconColor="text-yellow-600"
          iconBg="bg-yellow-100"
          // change={"Need attention"}
          changeColor="text-yellow-600"
        />
        <StatsCard
          title={"Manager"}
          value={managerCount}
          icon={<FaUserTie size={25} color="rgba(220,38,38)" />}
          iconColor="text-[rgba(220,38,38)]"
          iconBg="bg-[rgba(254,226,256)]"
          // change={"Under service"}
          changeColor="text-[rgba(220,38,38)]"
        />
      </div>

      <div className="bg-white rounded-xl p-4 my-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>

          <Button
            onClick={clearAllFilters}
            textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
            bgColor="bg-transparent">
            Clear All
          </Button>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-4 mb-4">
          {/* Search */}
          <FormField id={"search"} label="Search">
            <TextInput
              id="search"
              value={searchQuery}
              placeholder="Search by name"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          {/* Class Filter */}
          <FormField id={"roles"} label="Type">
            <SelectInput
              name="roles"
              id="roles"
              value={filters?.roles}
              onChange={(e) => handleFilterChange("roles", e.target.value)}
              options={[
                { label: "All", value: "All" },
                ...roles.map((x) => ({
                  label: x.name,
                  value: x.value,
                })),
              ]}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>
        </div>
      </div>

      <div className="w-full">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {" "}
              Driver List ({filteredDriver.length})
            </h2>
            <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
              <Button onClick={() => setIsModalOpen(true)}>
                <Plus className="w-4 h-4" />
                Add Driver
              </Button>

              <div>
                Showing {(currentPage - 1) * perPage + 1}-
                {Math.min(currentPage * perPage, paginatedTransport?.length)} of{" "}
                {paginatedTransport?.length}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 text-left">
                <tr>
                  <th className="px-4 py-5  text-xs font-medium text-gray-500 uppercase">
                    id
                  </th>
                  <th className="px-4 py-5  text-xs font-medium text-gray-500 uppercase">
                    Driver Name
                  </th>
                  <th className="px-4 py-5  text-xs font-medium text-gray-500 uppercase">
                    Phone Number
                  </th>
                  <th className="px-4 py-5  text-xs font-medium text-gray-500 uppercase">
                    type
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
                    key={transportData.driver_id}
                    className="hover:bg-gray-50">
                    <td className="px-4 py-4 text-sm">
                      {transportData.driver_id}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">
                      {/* Fixed width container to keep alignment consistent */}
                      <div className="flex items-center gap-2">
                        {" "}
                        {/* or w-56/w-60 depending on your content */}
                        {/* <div
                          className={`w-10 h-10 rounded-full ${transportData.bgColor} flex items-center justify-center text-white text-sm font-semibold mr-3`}
                        >
                          {transportData.initials}
                        </div> */}
                        <img
                          className="h-10 w-10 rounded-full"
                          src={
                            transportData?.photo_url ||
                            "/images/profile_image.png"
                          }
                          alt="avatar"
                        />
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {transportData.name}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-900">
                      {transportData.phone_number}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-900">
                      {getDriverType(transportData.driver_type)}
                    </td>

                    <td className="px-4 py-4 text-sm">
                      {getModeType(transportData.status)}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-start space-x-2">
                        <Button
                          onClick={() => handleOpenDrawer(transportData)}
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
                      No driver found.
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
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              perPage={perPage}
              setPerPage={setPerPage}
            />
          </div>
        </div>
      </div>

      {isModalOpen && (
        <AddDriver
          isOpen={isModalOpen}
          transportDetail={currentSelectedTransport}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelectedTransport({});
          }}
          onSave={handleSaveBus}
        />
      )}

      {isDrawerOpen && (
        <IndividualDetailsDrawer
          isOpen={isDrawerOpen}
          employee={selectedDriver}
          onClose={handleCloseDrawer}
        />
      )}
    </div>
  );
};

export default Page;
