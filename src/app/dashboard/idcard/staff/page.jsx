"use client";
import { post } from "@/lib/apiClient";
import { setIsLoader } from "@/redux/slice";
import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { letterColorMap } from "@/constants/letterColorMap";
import { Eye, Edit, Trash2, Plus } from "lucide-react";
import { IoMdPrint } from "react-icons/io";
import { useRouter } from "next/navigation";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import Button from "@/components/ui/Button";
const page = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState([]);

  const [filters, setFilters] = useState({
    class: "All Classes",
    section: "All Sections",
    bloodGroup: "All Bloods",
    busRoute: "All Routes",
    transport_fn: "All Transports (FN)",
    transport_an: "All Transports (AN)",
  });
  const [perPage, setPerPage] = useState(10);

  const [currentPage, setCurrentPage] = useState(1);
  const standards = useSelector((state) => state.common.standards);
  const sections = useSelector((state) => state.common.sections);
  const transport_mode_id = useSelector((state) => state.common.transportMode);

  // 🔄 Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset pagination if needed
  };

  // 🔄 Clear all filters
  const clearAllFilters = () => {
    setSearchQuery("");
    setFilters({
      class: "All Classes",
      section: "All Sections",
    });
    setCurrentPage(1);
  };

  useEffect(() => {
    getStudents();
  }, []);

  async function getStudents() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/teacher/read-all-staffs");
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

  const filteredStudents = useMemo(() => {
    console.log("standars", standards, sections);
    const filtered = students.filter((s) => {
      const matchClass =
        filters.class === "All Classes" || s.standard_value === filters.class;
      const matchSection =
        filters.section === "All Sections" ||
        s.section_value == filters.section;
      // const matchBloodGroup =
      //   filters.bloodGroup === "All Bloods" ||
      //   s.blood_group === filters.bloodGroup;
      // const matchBusRoute =
      //   filters.busRoute === "All Routes" || s.busRoute === filters.busRoute;
      // const matchTransportFn =
      //   filters.transport_fn === "All Transports (FN)" ||
      //   s.type_of_transport_fn == filters.transport_fn;
      // const matchTransportAn =
      //   filters.transport_an === "All Transports (AN)" ||
      //   s.type_of_transport_an == filters.transport_an;
      // console.log( s.mode_of_transport_fn === filters.transport_fn);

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
        // matchBloodGroup &&
        // matchBusRoute &&
        // matchTransportFn &&
        // matchTransportAn &&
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

  const toRoman = (value) => {
    const num = parseInt(value);

    // If it's not a number (e.g., "LKG"), return original string
    if (isNaN(num)) return value;

    const romanMap = [
      ["M", 1000],
      ["CM", 900],
      ["D", 500],
      ["CD", 400],
      ["C", 100],
      ["XC", 90],
      ["L", 50],
      ["XL", 40],
      ["X", 10],
      ["IX", 9],
      ["V", 5],
      ["IV", 4],
      ["I", 1],
    ];

    let roman = "";
    let remaining = num;

    for (const [symbol, val] of romanMap) {
      while (remaining >= val) {
        roman += symbol;
        remaining -= val;
      }
    }

    return roman;
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const [printMode, setPrintMode] = useState("A4"); // or "A3"

  const handleA3Print = () => {
    setPrintMode("A3");
    injectPrintStyles("A3");

    setTimeout(() => {
      handlePrint(); // Calls the above image-preloaded print function
    }, 100);
  };

  const handleA4Print = () => {
    setPrintMode("A4");
    injectPrintStyles("A4");
    setTimeout(() => {
      handlePrint();
    }, 100);
  };

  const handlePrint = () => {
    const images = document.querySelectorAll("#print-area img");
    let loadedCount = 0;

    if (images.length === 0) {
      window.print();
      return;
    }

    images.forEach((img) => {
      if (img.complete) {
        loadedCount++;
        if (loadedCount === images.length) window.print();
      } else {
        img.onload = () => {
          loadedCount++;
          if (loadedCount === images.length) window.print();
        };
      }
    });
  };

  const injectPrintStyles = (pageSize) => {
    // Remove existing print styles if any
    const existingStyle = document.getElementById("dynamic-print-styles");
    if (existingStyle) {
      existingStyle.remove();
    }

    // Create a new style element
    const style = document.createElement("style");
    style.id = "dynamic-print-styles";

    // Inject CSS for @page with dynamic size
    const pageSizeCSS = `
    @media print {
      @page {
        size: ${pageSize}; /* Set dynamic page size (A4 or A3) */
        margin: 1cm;
        backgroun:white;
      }
    }
  `;

    style.innerHTML = pageSizeCSS;
    document.head.appendChild(style);
  };

  return (
    <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
      <div className="bg-white rounded-xl p-4 mb-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>

          <Button
            onClick={clearAllFilters}
            textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
            bgColor="bg-transparent">
            Clear All
          </Button>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,_minmax(300px,_1fr))] gap-4 mb-4">
          <FormField id={"search"} label="Search">
            <TextInput
              id="search"
              value={searchQuery}
              placeholder="e.g. name or admission no"
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </FormField>

          <div className="flex gap-6 items-end">
            <div>
              <Button
                onClick={handleA4Print}
                bgColor="bg-orange-600 hover:bg-orange-700 w-36"
                textColor="text-white">
                <IoMdPrint className="w-4 h-4" />
                Print A4
              </Button>
            </div>
            <div>
              <Button
                onClick={handleA3Print}
                bgColor="bg-orange-600 hover:bg-orange-700 w-36"
                textColor="text-white">
                <IoMdPrint className="w-4 h-4" />
                Print A3
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Preview ID Cards ({filteredStudents.length} Staffs)
          </h2>
        </div>
        <div
          className={`mt-8 print:mt-0 print-area ${
            printMode === "A3"
              ? "a3-layout grid mx-auto grid-cols-[repeat(auto-fill,_minmax(264px,_1fr))] print:grid-cols-4 gap-[23px] justify-center items-center"
              : "a4-layout flex justify-center gap-10 flex-wrap print:items-start print:flex-col mx-auto"
          }`}
          id="print-area">
          {filteredStudents.map((student) => (
            <div
              key={student.staff_id}
              className={`print-card shadow-xl print:shadow-none border print:border-none border-gray-400 rounded-lg relative overflow-hidden ${
                printMode === "A4" ? "break-after-page" : " mx-auto print:mx-0"
              }`}
              style={{
                width: "6.985cm",
                height: "10.9cm",
              }}>
              {/* Background image */}
              <img
                src="/images/Staff_ID_Card.svg"
                alt="Background"
                className="absolute inset-0 w-full h-full object-cover p-0.5 print:p-0 rounded-lg "
              />

              {/* Foreground content */}
              <div className="absolute mt-18 flex flex-col w-full">
                {/* Top section with Year + Photo */}
                <div className="flex justify-center gap-1 pt-8">
                  {/* <div className="font-semibold text-[10px] text-center pt-4 px-1.5">
                    <p className="text-gray-600">Year</p>
                    <p className="text-[#900]">
                      {student?.academic_year || "2025-2026"}
                    </p>
                  </div> */}
                  <img
                    src={student?.photo_url}
                    alt="Student Photo"
                    className="w-[86px] h-[101px] aspect-[4/5] print:w-[86px] print:h-[101px] mt-2 print:mt-[0.56rem] ml-[0.15rem] rounded-sm "
                  />
                </div>

                {/* Info Section */}
                <div className="mt-4 w-full space-y-1 px-2">
                  <p className="font-bold text-[14px] leading-none text-center">
                    {student?.full_name},{" "}
                    <span className="font-normal text-[11px]">
                      {student?.personal_info?.education}
                    </span>
                  </p>

                  <p className="font-semibold text-red-500 text-center text-[12.5px]">
                    {student?.personal_info?.designation}
                  </p>

                  <div className="text-[10px] font-semibold">
                    <div className="grid grid-cols-[auto_auto_1fr] gap-1">
                      <p>Address</p>
                      <p>:</p>
                      <p className="break-words ">
                        {student?.address?.line_1}, {student?.address?.city},{" "}
                        {student?.address?.state} -{" "}
                        {student?.address?.postal_code}
                      </p>

                      <p>D.O.B</p>
                      <p>:</p>
                      <p>{formatDate(student?.personal_info?.date_of_birth)}</p>

                      <p>Mobile</p>
                      <p>:</p>
                      <p>
                        {student?.contact?.primary}{" "}
                        {student?.contact?.alternative &&
                          `/ ${student?.contact?.alternative}`}
                      </p>

                      <p>B. Group</p>
                      <p>:</p>
                      <p>{student?.personal_info?.blood_group || "-"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {/* <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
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

            <button
              className={`px-3 py-1 text-sm rounded ${
                "bg-blue-600 text-white"
              }`}
            >
              {currentPage}
            </button>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 text-sm text-gray-800 bg-gray-200 hover:bg-gray-100 rounded disabled:opacity-50 font-medium"
            >
              Next
            </button>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default page;
