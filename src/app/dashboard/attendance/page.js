"use client";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useState, useMemo, useEffect } from "react";
import { PiStudentFill, PiNoteFill } from "react-icons/pi";
import { FaBus, FaFilter } from "react-icons/fa6";
import { FaChalkboardTeacher } from "react-icons/fa";
import { IoPersonAdd } from "react-icons/io5";
import { BsFillPersonXFill } from "react-icons/bs";
import { BsFillPersonCheckFill } from "react-icons/bs";
import { BsFillPersonPlusFill } from "react-icons/bs";
import { HiMiniUserGroup } from "react-icons/hi2";
import { Eye, Edit, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { MdOutlineAccessTimeFilled } from "react-icons/md";
import { FaAddressCard } from "react-icons/fa6";
import { MdOutlineLogout } from "react-icons/md";
import { FaExclamationTriangle, FaBell } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { post } from "@/lib/apiClient";
import { setIsLoader } from "@/redux/slice";
import IndividualDetailsDrawer from "@/components/IndividualDetailsDrawer/IndividualDetailsDrawer";
import SelectInput from "@/components/ui/SelectInput";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import Pagination from "@/components/Pagination";
import DateInput from "@/components/ui/DateInput";

const letterColorMap = {
  A: "bg-blue-500",
  B: "bg-red-500",
  C: "bg-green-500",
  D: "bg-yellow-500",
  E: "bg-purple-500",
  F: "bg-pink-500",
  G: "bg-indigo-500",
  H: "bg-teal-500",
  I: "bg-orange-500",
  J: "bg-rose-500",
  K: "bg-cyan-500",
  L: "bg-emerald-500",
  M: "bg-sky-500",
  N: "bg-lime-500",
  O: "bg-fuchsia-500",
  P: "bg-violet-500",
  Q: "bg-amber-500",
  R: "bg-blue-700",
  S: "bg-red-700",
  T: "bg-green-700",
  U: "bg-yellow-700",
  V: "bg-purple-700",
  W: "bg-pink-700",
  X: "bg-indigo-700",
  Y: "bg-teal-700",
  Z: "bg-orange-700",
};

const Page = () => {
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    class: "All Classes",
    section: "All Sections",
    location: "All Locations",
    type: "All Types",
    timeRange: "All Time Range",
    checkin: "",
    checkout: "",
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const standards = useSelector((state) => state.common.standards);
  const sections = useSelector((state) => state.common.sections);
  const transport_mode_id = useSelector((state) => state.common.transportMode);

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [currentView, setCurrentView] = useState("student");
  const [attendance, setAttendance] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getAttendance();
  }, [currentView]);

  const getStatusBadge = (status, number) => {
    console.log(status);
    if (status === "Van" || status === "van") {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
          Van - {number}
        </span>
      );
    } else if (status === "Bus" || status === "bus") {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
          Bus - {number}
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
        {status}
      </span>
    );
  };

  const handleOpenDrawer = (student) => {
    let obj = {
      heading: "Student Details",
      photo_url: student?.photo_url,
      details: {
        NAME: student?.full_name,
        "ADMISSION NO": student?.admission_no,
        "Standard & Section": `${student?.standard_name} ${student?.section_name}`,
        RFID: student?.rfid_card_number,
        "Check-in": student?.check_in_time
          ?.substring(0, 10)
          ?.split("-")
          ?.reverse()
          ?.join("-"),

        "Blood Group": student?.blood_group,
        "PARENT / GUARDIAN": student?.parent_or_guardian_name,
        "PRIMARY ADDRESS": student?.primary_address,
        CITY: student?.city,
        DOB: student?.date_of_birth
          ? new Date(student.date_of_birth).toLocaleDateString("en-GB")
          : null,
        "PRIMARY NUMBER": student?.primary_number,
        "EMERGENCY CONTACT": student?.emergency_contact_name,
        // "MORNING TRANSPORT": getStatusBadge(
        //   transport_mode_id?.find(
        //     (mode) => mode.transport_type_id === student.type_of_transport_an
        //   )?.type_name || "Unknown",
        //   student.transport_id_an
        // ),
        // "AFTERNOON TRANSPORT": getStatusBadge(
        //   transport_mode_id?.find(
        //     (mode) => mode.transport_type_id === student.type_of_transport_fn
        //   )?.type_name || "Unknown",
        //   student.transport_id_fn
        // ),
      },
    };
    console.log("obj", obj);

    setSelectedStudent(obj);
    setIsDrawerOpen(true);
  };

  const students1 = [
    {
      initials: "MK",
      name: "Mohan Kumar",
      class: "Class 9A",
      id: "STU005",
      note: "Expected on Bus #7",
    },
    {
      initials: "SK",
      name: "Sneha Kapoor",
      class: "Class 8B",
      id: "STU006",
      note: "No RFID scan today",
    },
    {
      initials: "VG",
      name: "Vikram Gupta",
      class: "Class 10C",
      id: "STU007",
      note: "Expected on Bus #3",
    },
    {
      initials: "RP",
      name: "Riya Patel",
      class: "Class 7A",
      id: "STU008",
      note: "Last seen: Yesterday",
    },
    {
      initials: "AS",
      name: "Amit Singh",
      class: "Class 9C",
      id: "STU009",
      note: "Expected on Bus #12",
    },
  ];

  async function getAttendance() {
    dispatch(setIsLoader(true));
    try {
      const response = await post(
        currentView === "student"
          ? "/api/rfid/student_school_attendance_read"
          : "/api/rfid/staff_school_attendance"
      );
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);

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
          initials: getInitials(item.full_name),
          bgColor: getBgColorFromInitial(item.full_name),
        }));

        console.log("enrichedPaginated", enrichedPaginated);

        setAttendance(enrichedPaginated);
      } else {
        throw new Error("attendance response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  const handleCloseDrawer = () => {
    setSelectedStudent(null);
    setIsDrawerOpen(false);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({ ...prev, [filterType]: value }));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters({
      class: "All Classes",
      section: "All Sections",
      location: "All Locations",
      type: "All Types",
      timeRange: "All Time Range",
      checkin: "",
      checkout: "",
    });
    setSearchQuery("");
    setCurrentPage(1);
  };

  const filteredStudents = useMemo(() => {
    const filtered = attendance.filter((s) => {
      const matchClass =
        filters.class === "All Classes" || s.standard_name === filters.class;
      const matchSection =
        filters.section === "All Sections" ||
        s.section_name === filters.section;

      const matchCheckIn =
        filters.checkin === "" ||
        new Date(filters.checkin).toDateString() ===
          new Date(s.check_in_time).toDateString();

      const matchCheckOut =
        filters.checkout === "" ||
        new Date(filters.checkout).toDateString() ===
          new Date(s.check_out_time).toDateString();

      const matchLocation =
        filters.location === "All Locations" ||
        s.location.includes(filters.location);
      const matchType = filters.type === "All Types" || s.type === filters.type;
      const matchTimeRange =
        filters.timeRange === "All Time Range" ||
        s.timeRange === filters.timeRange;

      // console.log(matchSection)

      const matchSearch =
        searchQuery.trim() === "" ||
        String(s.full_name || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(s.admission_no || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return (
        matchClass &&
        matchSection &&
        matchCheckIn &&
        matchCheckOut &&
        matchLocation &&
        matchType &&
        matchTimeRange &&
        matchSearch
      );
    });

    const sorted = filtered.sort((a, b) => {
      const classAIndex = standards.findIndex(
        (s) => s.value.toUpperCase() === a.standard_value?.toUpperCase()
      );
      const classBIndex = standards.findIndex(
        (s) => s.value.toUpperCase() === b.standard_value?.toUpperCase()
      );

      if (classAIndex !== classBIndex) {
        return classAIndex - classBIndex;
      }

      const sectionAIndex = sections.findIndex(
        (sec) => sec.value.toUpperCase() === a.section_value?.toUpperCase()
      );
      const sectionBIndex = sections.findIndex(
        (sec) => sec.value.toUpperCase() === b.section_value?.toUpperCase()
      );

      return sectionAIndex - sectionBIndex;
    });

    return sorted;
  }, [attendance, filters, searchQuery]);

  const totalPages = Math.ceil(filteredStudents.length / perPage);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getTime = (timeRange) => {
    if (timeRange === "Present" || timeRange === "Normal") {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
          {timeRange}
        </span>
      );
    } else if (timeRange === "Absent") {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
          15 min late
        </span>
      );
    } else if (timeRange === "Transport") {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
          Transport
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
        {timeRange}
      </span>
    );
  };

  const getEntry = (entry) => {
    if (entry === "school") {
      return (
        <div className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 inline-flex items-center justify-center gap-1.5">
          {/* <MdOutlineLogout size={15} /> */}
          <span>{entry}</span>
        </div>
      );
    } else if (entry === "LATE ENTRY") {
      return (
        <div className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800 inline-flex items-center justify-center gap-1.5">
          {/* <MdOutlineLogout size={15} /> */}
          <span>{entry}</span>
        </div>
      );
    } else if (entry === "BUS ENTRY") {
      return (
        <div className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 inline-flex items-center justify-center gap-1.5">
          {/* <FaBus size={15} /> */}
          <span>{entry}</span>
        </div>
      );
    } else if (entry === "EXIT") {
      return (
        <div className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800 inline-flex items-center justify-center gap-1.5">
          {/* <MdOutlineLogout size={15} /> */}
          <span>{entry}</span>
        </div>
      );
    }
    return (
      <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
        {entry}
      </span>
    );
  };

  const formatTime = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);

    const formattedDate = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: "UTC",
    });

    const formattedTime = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    });

    return `${formattedDate} ${formattedTime}`;
  };

  return (
    <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        <StatsCard
          title={
            currentView === "student" ? "Present Students" : "Present Staff"
          }
          value={currentView === "student" ? attendance.length : "85"}
          icon={<BsFillPersonCheckFill size={25} color="rgba(5,150,105)" />}
          iconBg="bg-green-100"
          change="Active Today"
          changeColor="text-green-600"
        />
        <StatsCard
          title={currentView === "student" ? "Absent Students" : "Absent Staff"}
          value={currentView === "student" ? "0" : "6"}
          icon={<BsFillPersonXFill size={25} color="rgba(220,38,38)" />}
          iconBg="bg-red-100"
          change="Absent Today"
          changeColor="text-red-600"
        />
        <StatsCard
          title="Late Arrivals"
          value={currentView === "student" ? "0" : "2"}
          icon={<MdOutlineAccessTimeFilled size={25} color="rgba(202,138,4)" />}
          iconBg="bg-yellow-100"
          change="After 8:30 AM"
          changeColor="text-yellow-600"
        />
        <StatsCard
          title="RFID Scans"
          value={currentView === "student" ? "0" : "412"}
          icon={<FaAddressCard size={25} color="rgba(37,99,235)" />}
          iconBg="bg-blue-100"
          change="Entry/Exit logs"
          changeColor="text-blue-600"
        />
      </div>

      {/* --- Filters --- */}
      <div className="bg-white rounded-xl p-4 my-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4 flex-wrap">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>

          <div className="flex justify-center items-center my-4">
            <div className="bg-gray-200 rounded-full flex p-1">
              <button
                onClick={() => setCurrentView("student")}
                className={`min-w-30 px-4 py-2 rounded-full text-sm font-medium transition ${
                  currentView === "student"
                    ? "bg-blue-600 text-white"
                    : "text-gray-700"
                }`}>
                Students
              </button>
              <button
                onClick={() => setCurrentView("staff")}
                className={`min-w-30 px-4 py-2 rounded-full text-sm font-medium transition ${
                  currentView === "staff"
                    ? "bg-blue-600 text-white"
                    : "text-gray-700"
                }`}>
                Staff
              </button>
            </div>
          </div>
          <button
            onClick={clearAllFilters}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            Clear All
          </button>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] transition-width duration-300 gap-4 mb-4">
          {/* Search */}

          <FormField id={"search"} label="Search">
            <TextInput
              id="search"
              value={searchQuery}
              placeholder="e.g. name or admission no"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          {/* Class Filter */}
          <FormField id={"class"} label="Class">
            <SelectInput
              name="class"
              id="class"
              value={filters?.class}
              onChange={(e) => handleFilterChange("class", e.target.value)}
              options={[
                {
                  label: "All Classes",
                  value: "All Classes",
                },
                ...standards.map((x) => ({
                  label: x.value,
                  value: x.value,
                })),
              ]}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          <FormField id={"section"} label="Section">
            <SelectInput
              name="section"
              id="section"
              value={filters?.section}
              onChange={(e) => handleFilterChange("section", e.target.value)}
              options={[
                {
                  label: "All Sections",
                  value: "All Sections",
                },
                ...sections.map((x) => ({
                  label: x.value,
                  value: x.value,
                })),
              ]}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          <FormField id={"checkin"} label="Check In">
            <DateInput
              name="checkin"
              id="checkin"
              value={filters?.checkin}
              onChange={(e) => handleFilterChange("checkin", e.target.value)}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          <FormField id={"checkout"} label="Check Out">
            <DateInput
              name="checkout"
              id="checkout"
              value={filters?.checkout}
              onChange={(e) => handleFilterChange("checkout", e.target.value)}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>

          {/* Water Group */}
          {/* <div className="flex flex-col items-center gap-1">
                   <label className="block text-sm font-medium text-gray-700 mb-1">
                     Blood Group
                   </label>
                   <select
                     value={filters.bloodGroup}
                     onChange={(e) => handleFilterChange("bloodGroup", e.target.value)}
                     className="w-full px-3 py-2 bg-[#e9e9ed] rounded-md focus:outline-none"
                   >
                     <option value={"All Bloods"}>All Bloods</option>
                     {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                       <option key={bg} value={bg}>
                         {bg}
                       </option>
                     ))}
                   </select>
                 </div> */}

          {/* Status */}
          {/* <FormField id={"transport_fn"} label=" Transport (FN)">
            <SelectInput
              name="transport_fn"
              id="transport_fn"
              value={filters.transport_fn}
              onChange={(e) =>
                handleFilterChange("transport_fn", e.target.value)
              }
              options={[
                {
                  label: "All Transports (FN)",
                  value: "All Transports (FN)",
                },
                ...(transport_mode_id || []).map((x) => ({
                  label: x.type_name,
                  value: x.transport_type_id,
                })),
              ]}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField> */}

          {/* <FormField id={"transport_an"} label=" Transport (AN)">
            <SelectInput
              name="transport_an"
              className="!bg-[#e9e9ed] !border-gray-300"
              id="transport_an"
              value={filters.transport_an}
              onChange={(e) =>
                handleFilterChange("transport_an", e.target.value)
              }
              options={[
                {
                  label: "All Transports (AN)",
                  value: "All Transports (AN)",
                },
                ...(transport_mode_id || []).map((x) => ({
                  label: x.type_name,
                  value: x.transport_type_id,
                })),
              ]}
            />
          </FormField> */}
        </div>
      </div>

      {/* --- Students Table --- */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">
            {currentView === "student" ? "Student List" : "Staff List"}
          </h2>
          <div className="text-sm text-gray-600">
            Showing {(currentPage - 1) * perPage + 1}-
            {Math.min(currentPage * perPage, filteredStudents.length)} of{" "}
            {filteredStudents.length}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {/* <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Admin no
                </th> */}
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Name
                </th>
                {currentView === "student" && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Class/Section
                  </th>
                )}
                {currentView === "staff" && (
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Department
                  </th>
                )}
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Check-in
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Check-out
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Location
                </th>

                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedStudents.map((student) => (
                <tr key={student.admission_no} className="hover:bg-gray-50">
                  {/* <td className="px-4 py-4">
                    <div className="flex flex-col items-center">
                      <div className="text-sm font-medium text-gray-900">
                        {student.admission_no}
                      </div>
                      <div className="text-sm text-gray-500">
                        {student.student_id}
                      </div>
                    </div>
                  </td> */}
                  <td className="px-4 py-4 flex">
                    <div className="flex items-center min-w-1/2">
                      <div
                        className={`w-10 h-10 rounded-full ${student.bgColor} flex items-center justify-center text-white text-sm font-semibold mr-3`}>
                        {student.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {student.full_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {student.admission_no}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {student.standard_name} {student.section_name}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {formatTime(student.check_in_time)}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    {formatTime(student.check_out_time)}
                  </td>
                  <td className="px-4 py-4 text-sm">{student.location}</td>

                  <td className="px-4 py-4">{getTime(student.status)}</td>
                  <td className="px-4 py-4 flex justify-center">
                    <div className="flex space-x-2">
                      <button
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        onClick={() => handleOpenDrawer(student)}>
                        <Eye className="w-4 h-4" />
                      </button>
                      {/* <button className="p-1 text-gray-600 hover:bg-gray-50 rounded">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-1 text-red-600 hover:bg-red-50 rounded">
                        <Trash2 className="w-4 h-4" />
                      </button> */}
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedStudents.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-6 text-gray-500">
                    No students found.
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
      {/* <div className="bg-white rounded-lg shadow-md p-5 mt-5">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2 text-red-600 font-semibold">
            <FaExclamationTriangle />
            <span>
              Missing {currentView === "student" ? "Students" : "Staff"} Alert
            </span>
          </div>
          <div className="px-3 py-1 text-sm rounded-full bg-red-50 text-red-600">
            {students1.length} missing
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
          {students1.map((student, index) => (
            <div
              key={index}
              className="bg-red-50 border border-red-100 rounded-lg p-4 flex items-center justify-center"
            >
              <div className="w-12 h-12 flex items-center justify-center mx-5 rounded-full bg-red-500 text-white font-bold">
                {student.initials}
              </div>
              <div className="flex flex-col items-center justify-center">
                <h3 className="font-semibold text-gray-800">{student.name}</h3>
                <p className="text-sm text-gray-600">
                  {student.class} • {student.id}
                </p>
                <p className="text-xs text-red-600 mt-2">{student.note}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center text-sm text-gray-600">
          <p className="flex items-center gap-1">
            <span className="text-gray-500">ℹ</span>
            Parents have been automatically notified via SMS and WhatsApp
          </p>
          <button className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg">
            <FaBell /> Send Follow-up Alert
          </button>
        </div>
      </div> */}

      <IndividualDetailsDrawer
        isOpen={isDrawerOpen}
        employee={selectedStudent}
        onClose={handleCloseDrawer}
      />
    </div>
  );
};

export default Page;
