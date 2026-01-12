"use client";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useState, useMemo, useEffect } from "react";
import { BsFillPersonXFill } from "react-icons/bs";
import { BsFillPersonCheckFill } from "react-icons/bs";
import { BsFillPersonPlusFill } from "react-icons/bs";
import { HiMiniUserGroup } from "react-icons/hi2";
import { Eye, Edit, Trash2, Plus } from "lucide-react";
import { post } from "@/lib/apiClient";
import AddStudentModal from "@/widgets/AddStudentModal";
import { useDispatch, useSelector } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import toast from "react-hot-toast";
import StudentDetailsDrawer from "@/components/IndividualDetailsDrawer/IndividualDetailsDrawer";
import { letterColorMap } from "@/constants/letterColorMap";
import IndividualDetailsDrawer from "@/components/IndividualDetailsDrawer/IndividualDetailsDrawer";
import Pagination from "@/components/Pagination";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import SelectInput from "@/components/ui/SelectInput";
import Button from "@/components/ui/Button";

const Page = () => {
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    class: "All Classes",
    section: "All Sections",
    bloodGroup: "All Bloods",
    busRoute: "All Routes",
    transport_fn: "All Transports (FN)",
    transport_an: "All Transports (AN)",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [currentSelectedStudent, setCurrentSelectedStudent] = useState({});

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const standards = useSelector((state) => state.common.standards);
  const sections = useSelector((state) => state.common.sections);
  const transport_mode_id = useSelector((state) => state.common.transportMode);
  const transportDriverMode = useSelector(
    (state) => state.common.transportDriverMode
  );
  const [searchQuery, setSearchQuery] = useState("");

  const handleOpenDrawer = (student) => {
    let obj = {
      heading: "Student Details",
      photo_url: student?.photo_url,
      details: {
        NAME: student?.full_name,
        "ADMISSION NO": student?.admission_no,
        "Standard & Section": `${student?.standard_value} ${student?.section_value}`,
        RFID: student?.rfid_card_number,
        "Blood Group": student?.blood_group,
        "PARENT / GUARDIAN": student?.parent_or_guardian_name,
        "PRIMARY ADDRESS": student?.primary_address,
        CITY: student?.city,
        DOB: student?.date_of_birth
          ? new Date(student.date_of_birth).toLocaleDateString("en-GB")
          : null,
        "PRIMARY NUMBER": student?.primary_number,
        "EMERGENCY CONTACT": student?.emergency_contact_name,
        "MORNING TRANSPORT": getStatusBadge(
          transport_mode_id?.find(
            (mode) => mode.transport_type_id === student.type_of_transport_an
          )?.type_name || "Unknown",
          student.transport_id_an
        ),
        "AFTERNOON TRANSPORT": getStatusBadge(
          transport_mode_id?.find(
            (mode) => mode.transport_type_id === student.type_of_transport_fn
          )?.type_name || "Unknown",
          student.transport_id_fn
        ),
      },
    };
    console.log("obj", obj);

    setSelectedStudent(obj);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setSelectedStudent(null);
    setIsDrawerOpen(false);
  };

  useEffect(() => {
    getStudents();
  }, []);

  async function getStudents() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/student/read-all-student");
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

        // console.log(enrichedPaginated);

        setStudents(enrichedPaginated);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  const statsCardData = [
    {
      title: "Total Students",
      value: students.length || 0,
      icon: <HiMiniUserGroup size={25} color="text-selected" />,
      iconColor: "text-selected",
      iconBg: "bg-[rgba(219,234,254)]",
    },
    {
      title: "Present Today",
      value: "0",
      icon: <BsFillPersonCheckFill size={25} color="rgba(5,150,105)" />,
      iconColor: "text-[rgba(5,150,105)]",
      iconBg: "bg-[rgba(220,252,231)]",
    },
    {
      title: "Absent Today",
      value: "0",
      icon: <BsFillPersonXFill size={25} color="rgba(220,38,38)" />,
      iconColor: "text-[rgba(220,38,38)]",
      iconBg: "bg-[rgba(254,226,226)]",
    },
    {
      title: "New This Month",
      value: "0",
      icon: <BsFillPersonPlusFill size={25} color="rgba(147,51,234)" />,
      iconColor: "text-[rgba(147,51,234)]",
      iconBg: "bg-[rgba(243,232,255)]",
    },
  ];

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
    setCurrentPage(1);
  };

  const handleSaveBus = () => {
    getStudents();
  };

  const clearAllFilters = () => {
    console.log("triggered");
    setFilters({
      class: "All Classes",
      section: "All Sections",
      bloodGroup: "All Bloods",
      busRoute: "All Routes",
      transport_fn: "All Transports (FN)",
      transport_an: "All Transports (AN)",
    });
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handleEditStudent = (data) => {
    setCurrentSelectedStudent(data);
    setIsModalOpen(true);
  };

  const filteredStudents = useMemo(() => {
    console.log("standars", standards, sections);
    const filtered = students.filter((s) => {
      const matchClass =
        filters.class === "All Classes" || s.standard_value === filters.class;
      const matchSection =
        filters.section === "All Sections" ||
        (filters.section === "Section A" && s.section === "A") ||
        (filters.section === "Section B" && s.section === "B");
      const matchBloodGroup =
        filters.bloodGroup === "All Bloods" ||
        s.blood_group === filters.bloodGroup;
      const matchBusRoute =
        filters.busRoute === "All Routes" || s.busRoute === filters.busRoute;
      const matchTransportFn =
        filters.transport_fn === "All Transports (FN)" ||
        s.type_of_transport_fn == filters.transport_fn;
      const matchTransportAn =
        filters.transport_an === "All Transports (AN)" ||
        s.type_of_transport_an == filters.transport_an;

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
        matchBloodGroup &&
        matchBusRoute &&
        matchTransportFn &&
        matchTransportAn &&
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
  }, [filters, students, searchQuery]);

  const totalPages = Math.ceil(filteredStudents.length / perPage);

  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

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

  const handleStudentDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete student "${
        data?.full_name || data?.student_id
      }"?`
    );

    if (!confirmDelete) return;

    try {
      await getStudentDelete(data?.student_id);
      await getStudents();
    } catch (error) {
      console.error("Error deleting student:", error);
    }
  };

  async function getStudentDelete(data) {
    try {
      const response = await post("/api/student/delete-student", {
        student_id: data,
      });

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        toast.success(response?.message);
      } else {
        toast.success(response?.message);

        throw new Error("student response invalid");
      }
    } catch (err) {
      toast.success(response?.err);

      console.error("Error fetching transport:", err);
    }
  }

  return (
    <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-[10px] ">
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 gap-4 md:gap-6 ">
        {statsCardData.map((stat, index) => (
          <StatsCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            iconColor={stat.iconColor}
            iconBg={stat.iconBg}
          />
        ))}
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
          <FormField id={"transport_fn"} label=" Transport (FN)">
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
          </FormField>

          <FormField id={"transport_an"} label=" Transport (AN)">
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
          </FormField>
        </div>
      </div>

      {/* --- Students Table --- */}

      <div className="bg-white rounded-lg border border-gray-200 ">
        <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Students List ({filteredStudents.length})
          </h2>
          <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Student
            </Button>

            <div>
              Showing {(currentPage - 1) * perPage + 1}-
              {Math.min(currentPage * perPage, filteredStudents.length)} of{" "}
              {filteredStudents.length}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="lg:w-full w-[270%] sm:w-[200%]">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Student
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Class/Section
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  admission no
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Blood Group
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Guardian
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Transport (FN)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Transport (AN)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedStudents.map((student) => (
                <tr key={student.student_id} className="hover:bg-blue-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <img
                        className="h-10 w-10 rounded-full"
                        src={
                          student?.photo_url && student.photo_url.trim() !== ""
                            ? student.photo_url
                            : "/images/default-avatar.png"
                        }
                        alt={
                          student?.full_name
                            ? `${student.full_name}'s photo`
                            : "avatar"
                        }
                        onError={(e) => {
                          e.currentTarget.src = "/images/default-avatar.png"; // fallback if image fails
                        }}
                      />
                      <div className="block">
                        <div className="text-sm font-medium text-gray-900">
                          {student.full_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {student.rfid_card_number}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900 block">
                    {student.standard_value} - {student.section_value}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {student.admission_no}
                  </td>
                  <td className="px-4 py-4 text-sm">{student.blood_group}</td>
                  <td className="px-4 py-4 text-sm">
                    {student.parent_or_guardian_name}
                  </td>

                  <td className="px-4 py-4">
                    {getStatusBadge(
                      transport_mode_id?.find(
                        (mode) =>
                          mode.transport_type_id ===
                          student.type_of_transport_fn
                      )?.type_name || "Unknown",
                      student.transport_id_fn
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {getStatusBadge(
                      transport_mode_id?.find(
                        (mode) =>
                          mode.transport_type_id ===
                          student.type_of_transport_an
                      )?.type_name || "Unknown",
                      student.transport_id_an
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleOpenDrawer(student)}
                        textColor="text-blue-600"
                        bgColor="bg-transparent"
                        className="!p-1 hover:bg-blue-50 rounded">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleEditStudent(student)}
                        textColor="text-gray-600"
                        bgColor="bg-transparent"
                        className="!p-1  hover:bg-gray-100 rounded">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleStudentDelete(student)}
                        bgColor="bg-transparent"
                        textColor="text-red-600"
                        className="!p-1  hover:bg-red-50 rounded">
                        <Trash2 className="w-4 h-4" />
                      </Button>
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

      {isModalOpen && (
        <AddStudentModal
          isOpen={isModalOpen}
          studentDetail={currentSelectedStudent}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelectedStudent({});
          }}
          onSave={handleSaveBus}
        />
      )}

      <IndividualDetailsDrawer
        isOpen={isDrawerOpen}
        employee={selectedStudent}
        onClose={handleCloseDrawer}
      />
    </div>
  );
};

export default Page;
