"use client";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import SelectInput from "@/components/ui/SelectInput";
import TextInput from "@/components/ui/TextInput";
import { StatsCard } from "@/widgets/StatsCard";
import React, { useState, useMemo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FaMoneyBillWave,
  FaWallet,
  FaHourglassHalf,
  FaExclamationCircle,
} from "react-icons/fa";
import { Calendar, Plus, Users } from "lucide-react";
import Pagination from "@/components/Pagination";
import CreateFee from "@/widgets/CreateFee";
import toast from "react-hot-toast";
import { setIsLoader } from "@/redux/slice";
import { post } from "@/lib/apiClient";

// const feeOverviewData = [
//   {
//     title: "Total Fees",
//     value: "₹0", // You can use a number format function here
//     icon: <FaMoneyBillWave size={25} color="rgba(30,64,175)" />,
//     iconColor: "text-[rgba(30,64,175)]", // Indigo
//     iconBg: "bg-[rgba(224,231,255)]",
//   },
//   {
//     title: "Fees Collected",
//     value: "₹0",
//     icon: <FaWallet size={25} color="rgba(5,150,105)" />,
//     iconColor: "text-[rgba(5,150,105)]", // Green
//     iconBg: "bg-[rgba(220,252,231)]",
//   },
//   {
//     title: "Pending Fees",
//     value: "₹0",
//     icon: <FaHourglassHalf size={25} color="rgba(202,138,4)" />,
//     iconColor: "text-[rgba(202,138,4)]", // Amber
//     iconBg: "bg-[rgba(254,243,199)]",
//   },
//   {
//     title: "Overdue Payments",
//     value: "₹0",
//     icon: <FaExclamationCircle size={25} color="rgba(220,38,38)" />,
//     iconColor: "text-[rgba(220,38,38)]", // Red
//     iconBg: "bg-[rgba(254,226,226)]",
//   },
// ];

const page = () => {
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    class: "All Classes",
    section: "All Sections",
    search: "",
  });
  const standards = useSelector((state) => state.common.standards);
  const sections = useSelector((state) => state.common.sections);
  const [feeOverviewData, setFeeOverViewData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [isCreateFee, setIsCreateFee] = useState(false);
  // const [feeData, setFeeData] = useState([]);
  const clearAllFilters = () => {
    console.log("triggered");
    setFilters({
      class: "All Classes",
      section: "All Sections",
      search: "",
    });
  };

  useEffect(() => {
    async function getFeeData() {
      try {
        dispatch(setIsLoader(true));
        const response = await post("api/fee/read-student-fee");
        setFeeData(response.result || []);
        dispatch(setIsLoader(false));
      } catch (err) {
        toast.error("Error fetching fee details");
        console.error("Error fetching fee:", err);
      }
    }
    // getFeeData();
  }, []);
  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
    setCurrentPage(1);
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const generateFeeOverviewData = (feeItems) => {
    const totalCollected = feeItems.reduce(
      (sum, item) => sum + item.total_paid,
      0
    );
    const totalPending = feeItems.reduce(
      (sum, item) => sum + item.total_pending,
      0
    );
    const totalFees = totalCollected + totalPending;

    // If you want to calculate overdue here, you can — for now it's hardcoded to 0
    const overduePayments = 0;

    return [
      {
        title: "Total Fees",
        value: formatCurrency(totalFees),
        icon: <FaMoneyBillWave size={25} color="rgba(30,64,175)" />,
        iconColor: "text-[rgba(30,64,175)]", // Indigo
        iconBg: "bg-[rgba(224,231,255)]",
      },
      {
        title: "Fees Collected",
        value: formatCurrency(totalCollected),
        icon: <FaWallet size={25} color="rgba(5,150,105)" />,
        iconColor: "text-[rgba(5,150,105)]", // Green
        iconBg: "bg-[rgba(220,252,231)]",
      },
      {
        title: "Pending Fees",
        value: formatCurrency(totalPending),
        icon: <FaHourglassHalf size={25} color="rgba(202,138,4)" />,
        iconColor: "text-[rgba(202,138,4)]", // Amber
        iconBg: "bg-[rgba(254,243,199)]",
      },
      {
        title: "Overdue Payments",
        value: formatCurrency(overduePayments),
        icon: <FaExclamationCircle size={25} color="rgba(220,38,38)" />,
        iconColor: "text-[rgba(220,38,38)]", // Red
        iconBg: "bg-[rgba(254,226,226)]",
      },
    ];
  };

  const filteredFeeData = useMemo(() => {
    // return feeData.filter((s) => {
    //   const matchSection =
    //     filters.section === "All Sections" || s.section === filters.section;
    //   const matchClass =
    //     filters.class === "All Classes" || s.standard === filters.class;
    //   const matchSearch =
    //     filters.search.trim() === "" ||
    //     String(s.name || "")
    //       .toLowerCase()
    //       .includes(filters.search.toLowerCase());

    //   return matchSection && matchClass && matchSearch;
    // });

    return feeData;
  }, [feeData, filters]);

  const totalPages = Math.ceil(filteredFeeData.length / perPage);
  const paginatedFeesData = filteredFeeData.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  useEffect(() => {
    setFeeOverViewData(generateFeeOverviewData(filteredFeeData));
  }, [filteredFeeData]);

  return (
    <div>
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

        <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-4 mb-4">
          {/* Search */}

          <FormField id={"search"} label="Search Fees Name">
            <TextInput
              id="search"
              value={filters?.search}
              placeholder="e.g. First Term Fee"
              onChange={(e) => {
                handleFilterChange("search", e.target.value);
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
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4 my-6 gap-4 md:gap-6 ">
        {feeOverviewData.map((stat, index) => (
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

      <div className=" mb-6">
        <div className="bg-white rounded-2xl mb-6 border border-gray-200 ">
          <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 ">
            <h2 className="text-lg font-semibold text-gray-900">Fees List</h2>
            <div className="text-sm text-gray-600 flex sm:flex-row flex-row-reverse justify-between w-full sm:w-auto items-center gap-2">
              <Button onClick={() => setIsCreateFee(true)}>
                <Plus className="w-4 h-4" />
                Create Fee
              </Button>

              {/* <div>
              Showing {(currentPage - 1) * perPage + 1}-
              {Math.min(currentPage * perPage, filteredStudents.length)} of{" "}
              {filteredStudents.length}
            </div> */}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,_minmax(420px,_1fr))] gap-4">
          {filteredFeeData.map((fee) => (
            <FeeCard key={fee.id} data={fee} />
          ))}
        </div>
        {/* <div className="bg-white mt-6">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            perPage={perPage}
            setPerPage={setPerPage}
            className="!border-transparent !rounded-t-2xl !rounded-2xl shadow-lg"
          />
        </div> */}
      </div>

      {isCreateFee && (
        <CreateFee isOpen={isCreateFee} onClose={() => setIsCreateFee(false)} />
      )}
    </div>
  );
};

export default page;

const FeeCard = ({ data }) => {
  const {
    name,
    due_date,
    standard,
    section,
    value,
    details,
    total_paid,
    total_pending,
    id,
  } = data;

  const calculateProgress = (paid, pending) => {
    const total = paid + pending;
    return (paid / total) * 100;
  };

  const total = total_paid + total_pending;
  const progressPercent =
    total > 0 ? Math.round((total_paid / total) * 100) : 0;

  const progress = calculateProgress(total_paid, total_pending);
  const totalExpected = total_paid + total_pending;
  const studentsCount = Math.round(totalExpected / value);
  const paidStudents = Math.round((progress / 100) * studentsCount);

  const getProgressColor = (progress) => {
    if (progress >= 75) return "bg-green-500";
    if (progress >= 50) return "bg-yellow-500";
    if (progress >= 25) return "bg-orange-500";
    return "bg-red-500";
  };

  const formatCurrency = (amount) => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  return (
    <div
      key={id}
      className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl font-bold text-slate-800">
                {standard}
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-semibold">
                Section {section}
              </span>
            </div>
            <p className="text-slate-600 text-sm">{name}</p>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">{due_date}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700">
              Collection Progress
            </span>
            <span className="text-sm font-bold text-slate-800">
              {progress.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full ${getProgressColor(
                progress
              )} rounded-full transition-all duration-500 relative`}
              style={{ width: `${progress}%` }}>
              <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-green-50 rounded-xl p-4">
            <p className="text-xs text-green-700 font-medium mb-1">Collected</p>
            <p className="text-lg font-bold text-green-700">
              {formatCurrency(total_paid)}
            </p>
          </div>
          <div className="bg-orange-50 rounded-xl p-4">
            <p className="text-xs text-orange-700 font-medium mb-1">Pending</p>
            <p className="text-lg font-bold text-orange-700">
              {formatCurrency(total_pending)}
            </p>
          </div>
        </div>

        {/* Student Info */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-600" />
            <span className="text-sm text-slate-600">
              <span className="font-semibold text-slate-800">
                {paidStudents}
              </span>{" "}
              / {studentsCount} students paid
            </span>
          </div>
          <div className="text-sm text-slate-600">
            <span className="font-semibold text-slate-800">
              {formatCurrency(value)}
            </span>{" "}
            per student
          </div>
        </div>
      </div>
    </div>
  );
};

const feeData = [
  {
    id: 8000,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "LKG",
    section: "A",
    value: 4247,
    details: "First Term Fees collection",
    total_paid: 63705,
    total_pending: 233585,
  },
  {
    id: 8001,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "LKG",
    section: "B",
    value: 4165,
    details: "First Term Fees collection",
    total_paid: 158270,
    total_pending: 191590,
  },
  {
    id: 8002,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "LKG",
    section: "C",
    value: 3205,
    details: "First Term Fees collection",
    total_paid: 86535,
    total_pending: 35255,
  },
  {
    id: 8003,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "UKG",
    section: "A",
    value: 3934,
    details: "First Term Fees collection",
    total_paid: 129822,
    total_pending: 173096,
  },
  {
    id: 8004,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "UKG",
    section: "B",
    value: 3233,
    details: "First Term Fees collection",
    total_paid: 38796,
    total_pending: 67893,
  },
  {
    id: 8005,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "UKG",
    section: "C",
    value: 3442,
    details: "First Term Fees collection",
    total_paid: 103260,
    total_pending: 92934,
  },
  {
    id: 8006,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "1",
    section: "A",
    value: 3657,
    details: "First Term Fees collection",
    total_paid: 73140,
    total_pending: 47541,
  },
  {
    id: 8007,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "1",
    section: "B",
    value: 3308,
    details: "First Term Fees collection",
    total_paid: 82700,
    total_pending: 148860,
  },
  {
    id: 8008,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "1",
    section: "C",
    value: 3138,
    details: "First Term Fees collection",
    total_paid: 65898,
    total_pending: 156900,
  },
  {
    id: 8009,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "2",
    section: "A",
    value: 4561,
    details: "First Term Fees collection",
    total_paid: 177879,
    total_pending: 264538,
  },
  {
    id: 8010,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "2",
    section: "B",
    value: 3265,
    details: "First Term Fees collection",
    total_paid: 32650,
    total_pending: 189370,
  },
  {
    id: 8011,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "2",
    section: "C",
    value: 3044,
    details: "First Term Fees collection",
    total_paid: 27396,
    total_pending: 60880,
  },
  {
    id: 8012,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "3",
    section: "A",
    value: 4032,
    details: "First Term Fees collection",
    total_paid: 112896,
    total_pending: 221760,
  },
  {
    id: 8013,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "3",
    section: "B",
    value: 3151,
    details: "First Term Fees collection",
    total_paid: 3151,
    total_pending: 66171,
  },
  {
    id: 8014,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "3",
    section: "C",
    value: 3589,
    details: "First Term Fees collection",
    total_paid: 46657,
    total_pending: 46657,
  },
  {
    id: 8015,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "4",
    section: "A",
    value: 3937,
    details: "First Term Fees collection",
    total_paid: 133858,
    total_pending: 212598,
  },
  {
    id: 8016,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "4",
    section: "B",
    value: 4574,
    details: "First Term Fees collection",
    total_paid: 86906,
    total_pending: 0,
  },
  {
    id: 8017,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "4",
    section: "C",
    value: 3412,
    details: "First Term Fees collection",
    total_paid: 20472,
    total_pending: 194484,
  },
  {
    id: 8018,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "5",
    section: "A",
    value: 3568,
    details: "First Term Fees collection",
    total_paid: 0,
    total_pending: 174832,
  },
  {
    id: 8019,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "5",
    section: "B",
    value: 4457,
    details: "First Term Fees collection",
    total_paid: 31199,
    total_pending: 169366,
  },
  {
    id: 8020,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "5",
    section: "C",
    value: 3504,
    details: "First Term Fees collection",
    total_paid: 108624,
    total_pending: 161184,
  },
  {
    id: 8021,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "6",
    section: "A",
    value: 4413,
    details: "First Term Fees collection",
    total_paid: 39717,
    total_pending: 185346,
  },
  {
    id: 8022,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "6",
    section: "B",
    value: 4017,
    details: "First Term Fees collection",
    total_paid: 64272,
    total_pending: 160680,
  },
  {
    id: 8023,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "6",
    section: "C",
    value: 4684,
    details: "First Term Fees collection",
    total_paid: 107732,
    total_pending: 42156,
  },
  {
    id: 8024,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "7",
    section: "A",
    value: 4219,
    details: "First Term Fees collection",
    total_paid: 101256,
    total_pending: 37971,
  },
  {
    id: 8025,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "7",
    section: "B",
    value: 3254,
    details: "First Term Fees collection",
    total_paid: 26032,
    total_pending: 91112,
  },
  {
    id: 8026,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "7",
    section: "C",
    value: 3578,
    details: "First Term Fees collection",
    total_paid: 82294,
    total_pending: 85872,
  },
  {
    id: 8027,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "8",
    section: "A",
    value: 3935,
    details: "First Term Fees collection",
    total_paid: 51155,
    total_pending: 90505,
  },
  {
    id: 8028,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "8",
    section: "B",
    value: 4807,
    details: "First Term Fees collection",
    total_paid: 187473,
    total_pending: 48070,
  },
  {
    id: 8029,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "8",
    section: "C",
    value: 3578,
    details: "First Term Fees collection",
    total_paid: 39358,
    total_pending: 146698,
  },
  {
    id: 8030,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "9",
    section: "A",
    value: 3493,
    details: "First Term Fees collection",
    total_paid: 10479,
    total_pending: 192115,
  },
  {
    id: 8031,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "9",
    section: "B",
    value: 3696,
    details: "First Term Fees collection",
    total_paid: 92400,
    total_pending: 192192,
  },
  {
    id: 8032,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "9",
    section: "C",
    value: 3162,
    details: "First Term Fees collection",
    total_paid: 110670,
    total_pending: 101184,
  },
  {
    id: 8033,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "10",
    section: "A",
    value: 3824,
    details: "First Term Fees collection",
    total_paid: 65008,
    total_pending: 65008,
  },
  {
    id: 8034,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "10",
    section: "B",
    value: 4567,
    details: "First Term Fees collection",
    total_paid: 59371,
    total_pending: 146144,
  },
  {
    id: 8035,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "10",
    section: "C",
    value: 4943,
    details: "First Term Fees collection",
    total_paid: 59316,
    total_pending: 128518,
  },
  {
    id: 8036,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "11",
    section: "A",
    value: 4963,
    details: "First Term Fees collection",
    total_paid: 69482,
    total_pending: 39704,
  },
  {
    id: 8037,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "11",
    section: "B",
    value: 4216,
    details: "First Term Fees collection",
    total_paid: 113832,
    total_pending: 248744,
  },
  {
    id: 8038,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "11",
    section: "C",
    value: 4937,
    details: "First Term Fees collection",
    total_paid: 113551,
    total_pending: 153047,
  },
  {
    id: 8039,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "12",
    section: "A",
    value: 4374,
    details: "First Term Fees collection",
    total_paid: 113724,
    total_pending: 126846,
  },
  {
    id: 8040,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "12",
    section: "B",
    value: 4116,
    details: "First Term Fees collection",
    total_paid: 115248,
    total_pending: 230496,
  },
  {
    id: 8041,
    name: "First Term Fees",
    due_date: "16/11/2025",
    standard: "12",
    section: "C",
    value: 3397,
    details: "First Term Fees collection",
    total_paid: 10191,
    total_pending: 57749,
  },
];
