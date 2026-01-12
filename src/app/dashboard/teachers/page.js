"use client";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useState, useMemo, useEffect } from "react";
import { FaChalkboardTeacher } from "react-icons/fa";
import { BsFillPersonXFill } from "react-icons/bs";
import { BsFillPersonPlusFill } from "react-icons/bs";
import { Edit, Trash2, Plus, Eye } from "lucide-react";
import { FaUserGraduate } from "react-icons/fa";
import { post } from "@/lib/apiClient";
import AddTeacherModal from "@/widgets/AddTeacherModal";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import TeacherFilters from "@/components/Teachers/TeacherFilters";
import StudentDetailsDrawer from "@/components/IndividualDetailsDrawer/IndividualDetailsDrawer";
import IndividualDetailsDrawer from "@/components/IndividualDetailsDrawer/IndividualDetailsDrawer";
import Pagination from "@/components/Pagination";
import Button from "@/components/ui/Button";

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
    name: "",
    department: "All Departments",
    designation: "All Designation",
    section: "All Sections",
    work: "All Works",
    status: "All Status",
    class: "All Classes",
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teachers, setTeacher] = useState([]);
  const [currentSelectedTeacher, setCurrentSelectedTeacher] = useState({});
  const standards = useSelector((state) => state.common.standards);
  const sections = useSelector((state) => state.common.sections);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const designation = useSelector((state) => state.common.designation);
  const department = useSelector((state) => state.common.department);

  useEffect(() => {
    getTeachers();
  }, []);

  async function getTeachers() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/teacher/read-all-teacher");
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
          initials: getInitials(item.name),
          bgColor: getBgColorFromInitial(item.name),
        }));

        // console.log(enrichedPaginated);

        setTeacher(enrichedPaginated);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  const teachingCount = teachers.filter((t) => t.work === "teaching").length;
  const nonTeachingCount = teachers.filter(
    (t) => t.work === "non-teaching"
  ).length;

  const statsCardData = [
    {
      title: "Total Staffs",
      value: teachers.length || 0,
      icon: <FaChalkboardTeacher size={25} color="text-selected" />,
      iconColor: "text-selected",
      iconBg: "bg-[rgba(219,234,254)]",
    },
    {
      title: "Teacher Staffs",
      value: teachingCount,
      icon: <FaUserGraduate size={25} color="rgba(5,150,105)" />,
      iconColor: "text-[rgba(5,150,105)]",
      iconBg: "bg-[rgba(220,252,231)]",
    },
    {
      title: "Non-Teaching Staffs",
      value: nonTeachingCount,
      icon: <BsFillPersonXFill size={25} color="rgba(234,88,12)" />,
      iconColor: "text-[rgba(234,88,12)]",
      iconBg: "bg-[rgba(255,237,213)]",
    },
    {
      title: "Departments",
      value: department?.length,
      icon: <BsFillPersonPlusFill size={25} color="rgba(147,51,234)" />,
      iconColor: "text-[rgba(147,51,234)]",
      iconBg: "bg-[rgba(243,232,255)]",
    },
  ];

  const handleSaveBus = () => {
    getTeachers();
  };

  const handleTeacherDelete = async (data) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete teacher "${
        data?.name || data?.teacher_id
      }"?`
    );

    if (!confirmDelete) return;

    try {
      await getTeacherDelete(data?.teacher_id);
      await getTeachers();
    } catch (error) {
      console.error("Error deleting teacher:", error);
    }
  };

  async function getTeacherDelete(data) {
    try {
      const response = await post("api/teacher/delete-teacher", {
        teacher_id: data,
      });

      if (response.status) {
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

  const handleEditTeacher = (data) => {
    setCurrentSelectedTeacher(data);
    setIsModalOpen(true);
  };

  const filteredTeachers = useMemo(() => {
    return teachers.filter((s) => {
      const matchDepartment =
        filters.department === "All Departments" ||
        s.department === filters.department;
      const matchDesignation =
        filters.designation === "All Designation" ||
        s.designation === filters.designation;
      const matchWork = filters.work === "All Works" || s.work === filters.work;
      const matchClass =
        filters.class === "All Classes" || s.standard_value === filters.class;
      const matchStatus =
        filters.status === "All Status" || s.standard === filters.status;

      const matchSearch =
        filters.name.trim() === "" ||
        String(s.full_name || "")
          .toLowerCase()
          .includes(filters.name.toLowerCase());
      //   ||
      // String(s.admission_no || "")
      //   .toLowerCase()
      //   .includes(filters.name.toLowerCase());
      console.log(
        "check conditions",
        s.designation,
        filters.designation,
        matchDepartment,
        matchDesignation,
        matchWork,
        matchStatus,
        matchClass,
        matchSearch
      );
      return (
        matchDepartment &&
        matchDesignation &&
        matchWork &&
        matchStatus &&
        matchClass &&
        matchSearch
      );
    });
  }, [teachers, filters]);

  const totalPages = Math.ceil(filteredTeachers.length / perPage);
  const paginatedTeachers = filteredTeachers.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getStatusBadge = (status) => {
    if (status === "teaching") {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
          Teaching
        </span>
      );
    } else if (status === "non-teaching") {
      return (
        <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
          Non-Teaching
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
        {status}
      </span>
    );
  };

  const handleOpenDrawer = (teacher) => {
    let obj = {
      heading: "Teacher Details",
      photo_url: teacher?.photo_url,
      details: {
        NAME: teacher?.full_name,
        "EMPLOYEE NO": teacher?.emp_no,
        DOB: teacher?.date_of_birth,
        "BLOOD GROUP": teacher?.blood_group,
        EDUCATION: teacher?.education,
        DEPARTMENT: teacher?.department,
        "PRIMARY CONTACT NO": teacher?.primary_contact,
        "ALTERNATIVE CONTACT NO": teacher?.alternative_contact,
        ADDRESS: `${teacher?.address_line_1} ${
          teacher?.address_line_2 ? teacher?.address_line_2 : ""
        }`,
        CITY: teacher?.city,
        STATE: teacher?.state,
        PINCODE: teacher?.postal_code,
        RFID: teacher?.rfid_tag_number,
      },
    };
    console.log("obj", obj);
    setSelectedTeacher(obj);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setSelectedTeacher(null);
    setIsDrawerOpen(false);
  };

  return (
    <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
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

      {/* --- Filters --- */}

      <TeacherFilters
        filters={filters}
        onFilterChange={(type, value) => {
          setFilters((prev) => ({ ...prev, [type]: value }));
          setCurrentPage(1);
        }}
        onClearFilters={() => {
          setFilters({
            name: "",
            department: "All Departments",
            designation: "All Designation",
            work: "All Works",
            status: "All Status",
            class: "All Classes",
          });
          setCurrentPage(1);
        }}
        designation={designation}
        department={department}
      />

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Staffs List ({filteredTeachers.length})
          </h2>
          <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Add Staff
            </Button>

            <div>
              Showing {(currentPage - 1) * perPage + 1}-
              {Math.min(currentPage * perPage, filteredTeachers.length)} of{" "}
              {filteredTeachers.length}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Teacher
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Employee No
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Department
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Designation
                </th>

                {/* <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Class
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Section
                </th>*/}
                {/* <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Work
                </th> */}
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedTeachers.map((teacher) => (
                <tr key={teacher.teacher_id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <img
                        className="h-10 w-10 rounded-full"
                        src={
                          teacher?.photo_url && teacher.photo_url.trim() !== ""
                            ? teacher.photo_url
                            : "/images/default-avatar.png"
                        }
                        alt={
                          teacher?.full_name
                            ? `${teacher.full_name}'s photo`
                            : "avatar"
                        }
                        onError={(e) => {
                          e.currentTarget.src = "/images/default-avatar.png"; // fallback if image fails
                        }}
                      />
                      {/* <div
                        className={`w-10 h-10 rounded-full ${teacher.bgColor} flex items-center justify-center text-white text-sm font-semibold mr-3`}
                      >
                        {teacher.initials}
                      </div> */}
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {teacher.full_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {teacher.education}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {teacher.emp_no}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {teacher.department}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {teacher.designation}
                  </td>

                  {/* <td className="px-4 py-4 text-sm text-gray-900">
                    {teacher.standard_value}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">
                    {teacher.section_value}
                  </td> */}
                  {/* <td className="px-4 py-4 text-sm">
                    {getStatusBadge(teacher.work)}
                  </td> */}

                  <td className="px-4 py-4">
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => handleOpenDrawer(teacher)}
                        textColor="text-blue-600"
                        bgColor="bg-transparent"
                        className="!p-1 hover:bg-blue-50 rounded">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleEditTeacher(teacher)}
                        textColor="text-gray-600"
                        bgColor="bg-transparent"
                        className="!p-1  hover:bg-gray-100 rounded">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        onClick={() => handleTeacherDelete(teacher)}
                        bgColor="bg-transparent"
                        textColor="text-red-600"
                        className="!p-1  hover:bg-red-50 rounded">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {paginatedTeachers.length === 0 && (
                <tr>
                  <td colSpan={9} className="text-center py-6 text-gray-500">
                    No teachers found.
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
        <AddTeacherModal
          isOpen={isModalOpen}
          teacherDetail={currentSelectedTeacher}
          onClose={() => {
            setIsModalOpen(false);
            setCurrentSelectedTeacher({});
          }}
          onSave={handleSaveBus}
        />
      )}
      {isDrawerOpen && (
        <IndividualDetailsDrawer
          isOpen={isDrawerOpen}
          employee={selectedTeacher}
          onClose={handleCloseDrawer}
        />
      )}
    </div>
  );
};

export default Page;
