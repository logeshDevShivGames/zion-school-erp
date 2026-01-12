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

const Page = () => {
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    class: "All Classes",
    section: "All Sections",
    // bloodGroup: "All Bloods",
    // busRoute: "All Routes",
    // transport_fn: "All Transports (FN)",
    // transport_an: "All Transports (AN)",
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
  const [selectedIndex, setSelectedIndex] = useState(null);

  console.log("sai sham", transport_mode_id, transportDriverMode);

  const handleStudentClick = (student) => {
    const index = filteredStudents.findIndex(
      (s) => s.student_id === student.student_id
    );
    setSelectedIndex(index);
    setSelectedStudent(student);


  };

  const navigateStudent = (direction) => {
    const newIndex = selectedIndex + direction;
    console.log("new index",newIndex )

    if (newIndex >= 0 && newIndex < filteredStudents.length) {
    console.log("new index",newIndex ,newIndex >= 0 && newIndex < filteredStudents.length)

      setSelectedIndex(newIndex);
      setSelectedStudent(filteredStudents[newIndex]);
    }
  };

  const handleCloseForm = () => {
    setSelectedStudent(null);
  };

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
        DOB: student?.date_of_birth,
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

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({ ...prev, [filterType]: value }));
    setCurrentPage(1);
  };

  const handleSaveBus = () => {
    getStudents();
  };

  const clearAllFilters = () => {
    setFilters({
      class: "All Classes",
      section: "All Sections",
    });
    setSearchQuery('');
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
        s.section_value == filters.section;

      const matchSearch =
        searchQuery.trim() === "" ||
        String(s.full_name || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        String(s.admission_no || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return matchClass && matchSection && matchSearch;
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
      return <span className=" py-1  ">Van - {number}</span>;
    } else if (status === "Bus" || status === "bus") {
      return <span className=" py-1  ">Bus - {number}</span>;
    }
    return <span className=" py-1 ">{status}</span>;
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
    <div className="flex w-full flex-col mx-auto max-w-sm bg-[#F5F8FF] pb-[10px]">
      {!selectedStudent && (
        <div className="bg-white rounded-xl p-4 mb-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
            <button
              onClick={clearAllFilters}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Clear All
            </button>
          </div>

          <div className="grid grid-cols-2  gap-4 mb-4">
            <div className="flex flex-col items-center gap-1">
              <select
                value={filters.class}
                onChange={(e) => handleFilterChange("class", e.target.value)}
                className="w-full px-3 py-2 bg-[#e9e9ed] rounded-md focus:outline-none"
              >
                <option value={"All Classes"}>All Classes</option>
                {standards.map((standard) => (
                  <option key={standard.standard_id} value={standard.value}>
                    {standard.value}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col items-center gap-1">
              <select
                value={filters.section}
                onChange={(e) => handleFilterChange("section", e.target.value)}
                className="w-full px-3 py-2 bg-[#e9e9ed] rounded-md focus:outline-none"
              >
                <option value={"All Sections"}>All Sections</option>
                {sections.map((section) => (
                  <option key={section.section_id} value={section.value}>
                    {section.value}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col col-span-2 items-center gap-1">
              <input
                type="text"
                placeholder="Search by Admission No or Name"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-gray-100"
              />
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 mb-4">
        {!selectedStudent ? (
          <>
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Students List
              </h2>
              <div className="text-sm text-gray-600 flex flex-row items-center gap-2">
                {/* <button
              onClick={() => setIsModalOpen(true)}
              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Student
            </button> */}
                Showing {(currentPage - 1) * perPage + 1}-
                {Math.min(currentPage * perPage, filteredStudents.length)} of{" "}
                {filteredStudents.length}
              </div>
            </div>
            <div className="p-4">
              {paginatedStudents.map((student) => (
                <div
                  key={student?.student_id}
                  onClick={() => handleStudentClick(student)}
                  className="bg-white rounded-xl p-4 mb-4 shadow-md cursor-pointer transition-transform duration-200 ease-in-out hover:shadow-lg border-l-4 border-indigo-400"
                >
                  <h3 className="font-bold"> {student.full_name}</h3>
                  <div className="flex justify-between mt-2">
                    <span className="text-[13px] text-[#666]">
                      Admission: <strong> {student.admission_no}</strong>
                    </span>
                    <span className="text-[13px] text-[#666]">
                      Class:{" "}
                      <strong>
                        {" "}
                        {student.standard_value} - {student.section_value}
                      </strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <span className="flex flex-col col-span-1 text-[13px] ">
                      RFID:{" "}
                      <strong className="text-[#666]">
                        {" "}
                        {student.rfid_card_number}
                      </strong>
                    </span>
                    <div className="flex flex-col text-[13px] justify-end items-end col-span-2 whitespace-nowrap">
                      <span>Transport:</span>
                      <strong className="flex text-[#666]">
                        <div>
                          {getStatusBadge(
                            transport_mode_id?.find(
                              (mode) =>
                                mode.transport_type_id ===
                                student.type_of_transport_fn
                            )?.type_name || "Unknown",
                            student.transport_id_fn
                          )}
                        </div>
                        -
                        <div>
                          {getStatusBadge(
                            transport_mode_id?.find(
                              (mode) =>
                                mode.transport_type_id ===
                                student.type_of_transport_an
                            )?.type_name || "Unknown",
                            student.transport_id_an
                          )}
                        </div>
                      </strong>
                    </div>
                  </div>
                </div>
              ))}{" "}
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
              <div className="flex items-center">
                <select
                  value={perPage}
                  onChange={(e) => setPerPage(Number(e.target.value))}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm pr-8"
                >
                  <option value={5}>5 per page</option>
                  <option value={10}>10 per page</option>
                  <option value={25}>25 per page</option>
                  <option value={50}>50 per page</option>
                  <option value={100}>100 per page</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1 text-sm text-gray-800 bg-gray-200 hover:bg-gray-100 rounded disabled:opacity-50 font-medium"
                >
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
                  }`}
                >
                  {currentPage}
                </button>
                {/* ))} */}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="px-3 py-1 text-sm text-gray-800 bg-gray-200 hover:bg-gray-100 rounded disabled:opacity-50 font-medium"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          <StudentForm
            student={selectedStudent}
            onClose={handleCloseForm}
            transportModes={transport_mode_id}
            onSave={() => {
              handleCloseForm();
              getStudents();
            }}
            onNext={() => navigateStudent(1)}
            onPrev={() => navigateStudent(-1)}
            disablePrev={selectedIndex === 0}
            disableNext={selectedIndex === filteredStudents.length - 1}
          />
        )}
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

const StudentForm = ({
  student,
  transportModes,
  onClose,
  onSave,
  onPrev,
  onNext,
  disablePrev,
  disableNext,
}) => {
  const [formData, setFormData] = useState({
    full_name: student.full_name || "",
    admission_no: student.admission_no || "",
    rfid_card_number: student.rfid_card_number || "",
    type_of_transport_fn: student.type_of_transport_fn || "",
    transport_id_fn: student.transport_id_fn || "",
    trip_no_fn: "",
    type_of_transport_an: student.type_of_transport_an || "",
    transport_id_an: student.transport_id_an || "",
    trip_no_an: "",
  });

    useEffect(() => {
    setFormData({
      full_name: student?.full_name || "",
      admission_no: student?.admission_no || "",
      rfid_card_number: student?.rfid_card_number || "",
      type_of_transport_fn: student?.type_of_transport_fn || "",
      transport_id_fn: student?.transport_id_fn || "",
      trip_no_fn: "",   
      type_of_transport_an: student?.type_of_transport_an || "",
      transport_id_an: student?.transport_id_an || "",
      trip_no_an: "",
    });
  }, [student]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    const isValid = validateForm();
    if (!isValid) return;

    const updatedStudent = { ...student, ...formData };
    onSave(updatedStudent);
  };

  const validateForm = () => {
    const {
      full_name,
      admission_no,
      rfid_card_number,
      type_of_transport_fn,
      transport_id_fn,
      type_of_transport_an,
      transport_id_an,
    } = formData;

    if (!full_name.trim()) {
      toast.error("Full name is required");
      return false;
    }

    if (!admission_no) {
      toast.error("Admission number is required");
      return false;
    }

    if (!rfid_card_number) {
      toast.error("RFID card number is required");
      return false;
    }

    if (!type_of_transport_fn) {
      toast.error("Please select Forenoon Transport Mode");
      return false;
    }

    if (!transport_id_fn) {
      toast.error("Forenoon Transport ID is required");
      return false;
    }

    if (!type_of_transport_an) {
      toast.error("Please select Afternoon Transport Mode");
      return false;
    }

    if (!transport_id_an) {
      toast.error("Afternoon Transport ID is required");
      return false;
    }

    return true; // if all checks pass
  };
  if (!student) return null;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 w-full max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onClose}
          className="px-3 py-2 rounded-md border border-gray-300 hover:bg-gray-100 text-sm"
        >
          ← Back
        </button>
        <h2 className="text-lg font-semibold">Edit Student</h2>
      </div>
      <div className="flex gap-2 mb-5">
        <button
          id="prevBtn"
          onClick={onPrev}
          className="px-2 py-2 w-48 bg-blue-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={disablePrev}
        >
          ← Previous Student
        </button>
        <button
          id="nextBtn"
          onClick={onNext}
          className="px-2 py-2 w-48 bg-blue-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={disableNext}
        >
          Next Student →
        </button>
      </div>

      {/* --- Inputs --- */}
      <div className="flex flex-col gap-4">
        <div>
          <label className="text-sm font-medium">Name</label>
          <input
            type="text"
            value={formData.full_name}
            onChange={(e) => handleChange("full_name", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Admission No</label>
          <input
            type="text"
            value={formData.admission_no}
            onChange={(e) => handleChange("admission_no", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md mt-1"
          />
        </div>

        <div>
          <label className="text-sm font-medium">RFID</label>
          <input
            type="text"
            value={formData.rfid_card_number}
            onChange={(e) => handleChange("rfid_card_number", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md mt-1"
          />
        </div>

        {/* ForeNoon Transport */}
        <div>
          <h3 className="text-blue-600 font-medium">Forenoon (FN) Transport</h3>
          <div>
            <label className="text-sm font-medium">Transport Mode (FN)</label>
            <select
              className="w-full px-3 py-2 border rounded-md mt-2"
              value={formData.type_of_transport_fn}
              onChange={(e) =>
                handleChange("type_of_transport_fn", e.target.value)
              }
            >
              {transportModes?.map((transport) => (
                <option
                  key={transport.transport_type_id}
                  value={transport.transport_type_id}
                >
                  {transport.type_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Transport ID (FN)</label>
            <input
              type="text"
              value={formData.transport_id_fn}
              onChange={(e) => handleChange("transport_id_fn", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md mt-2"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Trip No (FN)</label>
            <input
              type="text"
              value={formData.trip_no_fn}
              onChange={(e) => handleChange("trip_no_fn", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md mt-2"
            />
          </div>
        </div>

        {/* Afternoon Transport */}
        <div>
          <h3 className="text-blue-600 font-medium">
            Afternoon (AN) Transport
          </h3>
          <div>
            <label className="text-sm font-medium">Transport Mode (AN)</label>
            <select
              className="w-full px-3 py-2 border rounded-md mt-2"
              value={formData.type_of_transport_an}
              onChange={(e) =>
                handleChange("type_of_transport_an", e.target.value)
              }
            >
              {transportModes?.map((transport) => (
                <option
                  key={transport.transport_type_id}
                  value={transport.transport_type_id}
                >
                  {transport.type_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Transport ID (AN)</label>
            <input
              type="text"
              value={formData.transport_id_an}
              onChange={(e) => handleChange("transport_id_an", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md mt-2"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Trip No (AN)</label>
            <input
              type="text"
              defaultValue={formData?.trip_no_an}
              onChange={(e) => handleChange("trip_no_an", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md mt-2"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSubmit}
        className="mt-6 w-full py-2 bg-blue-600 text-white rounded-md font-medium disabled:opacity-50"
      >
        Save Changes
      </button>
    </div>
  );
};
