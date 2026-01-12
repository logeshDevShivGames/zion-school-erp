"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  Search,
  X,
  MessageSquare,
  Tag,
  Calendar,
  ChevronDown,
  User,
} from "lucide-react";
import SelectInput from "@/components/ui/SelectInput";
import { useDispatch, useSelector } from "react-redux";
import FormField from "@/components/ui/FormField";
import { setIsLoader } from "@/redux/slice";
import { post } from "@/lib/apiClient";
import TextInput from "@/components/ui/TextInput";
import toast from "react-hot-toast";

export default function CreateCollection() {
  const dispatch = useDispatch();
  const [filters, setFilters] = useState({
    class: "All Classes",
    section: "All Sections",
    search: "",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [studentsData, setStudentsData] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState("");

  const [paymentType, setPaymentType] = useState("Cash");
  const [paymentDate, setPaymentDate] = useState("18-10-2025");

  const [isOpen, setIsOpen] = useState(false);
  const [studentFees, setStudentFees] = useState([
    {
      student_id: 900,
      full_name: "S.AGILESH",
      group_id: 3,
      group_name: "lkg",
      fee_id: 1,
      fee_name: "term fee",
      fee_amount: 5000,
      total_paid: 1000,
      total_discount: 500,
      balance_amount: 3500,
    },
    {
      student_id: 900,
      full_name: "S.AGILESH",
      group_id: 4,
      group_name: "lkg",
      fee_id: 2,
      fee_name: "term fee",
      fee_amount: 10000,
      total_paid: 0,
      total_discount: 0,
      balance_amount: 10000,
    },
    {
      student_id: 900,
      full_name: "S.AGILESH",
      group_id: 3,
      group_name: "lkg",
      fee_id: 4,
      fee_name: "Second Term Fee",
      fee_amount: 21000,
      total_paid: 0,
      total_discount: 0,
      balance_amount: 21000,
    },
  ]);

  const dropdownRef = useRef();

  useEffect(() => {
    getStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent?.student_id) {
      getStudentFeeData();
    }

    async function getStudentFeeData() {
      dispatch(setIsLoader(true));
      try {
        const response = await post("api/fee/read-student-fee", {
          student_id: selectedStudent?.student_id,
        });
        // console.log("response", response);
        dispatch(setIsLoader(false));

        if (response.status) {
          const result = response.result;

          setStudentFees(result);
        } else {
          throw new Error("teachers response invalid");
        }
      } catch (err) {
        dispatch(setIsLoader(false));

        console.error("Error fetching teachers:", err);
      }
    }
  }, [selectedStudent]);

  async function getStudents() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/student/read-all-student");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;

        setStudentsData(result);
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  const calculateTotals = () => {
    let totalFee = 0;
    let totalPaid = 0;
    let totalDiscount = 0;
    let totalBalance = 0;

    studentFees.forEach((fee) => {
      totalFee += fee.fee_amount;
      totalPaid += fee.total_paid;
      totalDiscount += fee.total_discount;
      totalBalance += fee.balance_amount;
    });

    return { totalFee, totalPaid, totalDiscount, totalBalance };
  };

  const { totalFee, totalPaid, totalDiscount, totalBalance } =
    calculateTotals();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Add this function inside your CreateCollection component
  const handleSubmitSinglePayment = async (fee) => {
    console.log("fee", fee);
    if (!selectedStudent || !selectedStudent.student_id) {
      alert("Please select a student before submitting payment.");
      return;
    }

    const paymentData = {
      student_id: selectedStudent.student_id,
      fee_id: fee.fee_id,
      remark: fee.remark || "Payment via portal",
      payment_type: fee?.payment_type,
      payment_date: new Date().toISOString().split("T")[0],
      discount_amount: fee.total_discount || 0,
      payment_amount: fee.pay_now,
    };

    try {
      dispatch(setIsLoader(true));
      const response = await post("api/fee/create-collection", paymentData); // replace with your API
      dispatch(setIsLoader(false));

      if (response.status) {
        // Reset pay_now for that fee only
        const updatedFees = studentFees.map((f) =>
          f.fee_id === fee.fee_id ? { ...f, pay_now: 0 } : f
        );
        // setStudentFees(updatedFees);
      } else {
        throw new Error("Failed to submit payment");
      }
    } catch (error) {
      dispatch(setIsLoader(false));
      console.error("Error submitting payment:", error);
      toast.error("Error submitting payment. Please try again.");
    }
  };

  return (
    <div className="  px-4">
      {/* 🔵 Screen Heading */}
      <h1 className="text-2xl font-bold text-gray-700 mb-6 ">
        Student Payment
      </h1>

      {/* Filter Card */}
      <div
        className="bg-white rounded-xl p-6 border border-gray-300 shadow-sm mx-auto"
        ref={dropdownRef}>
        <FormField id="search" label="Search Student">
          {/* Keep input + dropdown wrapped together */}
          <div className="relative w-full">
            {/* Input */}
            <TextInput
              id="search"
              placeholder="Search by student name..."
              value={searchQuery}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsOpen(true);
              }}
            />

            {/* Dropdown */}
            {isOpen && (
              <div className="absolute left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-auto z-20">
                {studentsData
                  .filter((s) =>
                    s.full_name
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase())
                  )
                  .map((x) => (
                    <div
                      key={x.student_id}
                      onClick={() => {
                        setSelectedStudent(x);
                        setIsOpen(false);
                        setSearchQuery(x.full_name);
                      }}
                      className={`flex items-center px-4 py-3 cursor-pointer hover:bg-blue-50 ${
                        selectedStudent === x.student_id ? "bg-blue-50" : ""
                      }`}>
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 text-lg font-bold">
                        {x.full_name.charAt(0)}
                      </div>

                      <div className="ml-3">
                        <p className="font-medium text-gray-800">
                          {x.full_name}
                        </p>
                        <p className="text-sm text-gray-500">
                          Std {x.standard_value} • Sec {x.section_value}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </FormField>
      </div>

      {/* Main Content */}
      <div className="py-6">
        {/* Log Section */}
        {/* <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-red-50 rounded-lg p-4">
            <div className="text-sm font-medium text-gray-600 mb-2">Total</div>
            <div className="text-2xl font-bold text-gray-900">₹10000</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-sm font-medium text-gray-600 mb-2">Paid</div>
            <div className="text-2xl font-bold text-green-600">₹0</div>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-sm font-medium text-gray-600 mb-2">
              Discount
            </div>
            <div className="text-2xl font-bold text-blue-600">₹0</div>
          </div>
          <div className="bg-orange-50 rounded-lg p-4">
            <div className="text-sm font-medium text-gray-600 mb-2">
              Pending
            </div>
            <div className="text-2xl font-bold text-orange-600">₹10000</div>
          </div>
        </div> */}

        <div className="bg-white rounded-xl p-6 border border-gray-300 shadow-sm mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {selectedStudent.full_name || "No Student "}
                </h3>
                <p className="text-sm text-gray-600">
                  {selectedStudent.parent_or_guardian_name
                    ? `S/O ${selectedStudent.parent_or_guardian_name}`
                    : "Guardian information not available"}
                </p>
                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                  <span>
                    Class: {selectedStudent.standard_value} -{" "}
                    {selectedStudent.section_value}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="grid grid-cols-4 gap-4 mt-6">
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div className="text-sm font-medium text-gray-600 mb-2">
                Total Fee
              </div>
              <div className="text-2xl font-bold text-gray-900">
                ₹{totalFee}
              </div>
            </div>
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <div className="text-sm font-medium text-gray-600 mb-2">
                Total Paid
              </div>
              <div className="text-2xl font-bold text-green-600">
                ₹{totalPaid}
              </div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <div className="text-sm font-medium text-gray-600 mb-2">
                Total Discount
              </div>
              <div className="text-2xl font-bold text-blue-600">
                ₹{totalDiscount}
              </div>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
              <div className="text-sm font-medium text-gray-600 mb-2">
                Pending Balance
              </div>
              <div className="text-2xl font-bold text-orange-600">
                ₹{totalBalance}
              </div>
            </div>
          </div>
        </div>

        {/* Student Fees Payment List */}
        <div className="bg-white rounded-xl p-6 border border-gray-300 shadow-sm mb-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">
              Student Fees Overview
            </h3>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>{studentFees.length} fee(s) found</span>
            </div>
          </div>

          <div className="space-y-4">
            {studentFees.map((fee, index) => (
              <div
                key={fee.fee_id}
                className="border border-gray-200 rounded-lg hover:border-blue-300 transition-all duration-200 bg-gradient-to-r from-white to-gray-50/50">
                {/* Fee Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-sm">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 text-lg">
                        {fee.fee_name}
                      </h4>
                      <p className="text-sm text-gray-500">
                        Group: {fee.group_name}
                      </p>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      fee?.balance_amount == null || fee?.fee_amount == null
                        ? "bg-gray-100 text-gray-700"
                        : Number(fee.balance_amount) === 0
                        ? "bg-green-100 text-green-800"
                        : Number(fee.balance_amount) === Number(fee.fee_amount)
                        ? "bg-red-100 text-red-800"
                        : "bg-orange-100 text-orange-800"
                    }`}>
                    {fee?.balance_amount == null || fee?.fee_amount == null
                      ? "Unknown"
                      : Number(fee.balance_amount) === 0
                      ? "Paid"
                      : Number(fee.balance_amount) === Number(fee.fee_amount)
                      ? "Pending"
                      : "Partial"}
                  </div>
                </div>

                {/* Fee Details */}
                <div className="p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-sm text-gray-600 mb-1">
                        Total Fee
                      </div>
                      <div className="text-lg font-bold text-gray-900">
                        ₹{(fee?.fee_amount ?? 0).toLocaleString()}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-sm text-gray-600 mb-1">Paid</div>
                      <div className="text-lg font-bold text-green-600">
                        ₹{(fee?.total_paid ?? 0).toLocaleString()}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-sm text-gray-600 mb-1">Discount</div>
                      <div className="text-lg font-bold text-blue-600">
                        ₹{(fee?.total_discount ?? 0).toLocaleString()}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-sm text-gray-600 mb-1">Balance</div>
                      <div className="text-lg font-bold text-orange-600">
                        ₹{(fee?.balance_amount ?? 0).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {fee.balance_amount > 0 && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Payment Progress</span>
                        <span>
                          {Math.round(
                            ((fee.fee_amount - fee.balance_amount) /
                              fee.fee_amount) *
                              100
                          )}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${
                              ((fee.fee_amount - fee.balance_amount) /
                                fee.fee_amount) *
                              100
                            }%`,
                          }}></div>
                      </div>
                    </div>
                  )}

                  {/* Payment Input */}
                  {fee.balance_amount > 0 && (
                    <div className="flex flex-col md:flex-row md:items-end gap-4 pt-4 border-t border-gray-100">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Payment Amount
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                            ₹
                          </span>
                          <input
                            type="number"
                            min="0"
                            max={fee.balance_amount}
                            placeholder={`Enter amount (max ₹${fee.balance_amount.toLocaleString()})`}
                            className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
                            onChange={(e) => {
                              const value = Math.min(
                                Number(e.target.value),
                                fee.balance_amount
                              );
                              const updatedFees = studentFees.map((f) =>
                                f.fee_id === fee.fee_id
                                  ? { ...f, pay_now: value }
                                  : f
                              );
                              setStudentFees(updatedFees);
                            }}
                            value={fee.pay_now || ""}
                          />
                        </div>
                        {fee.pay_now > 0 && (
                          <div className="text-xs text-gray-500 mt-1"></div>
                        )}
                      </div>

                      <div className="md:w-48">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Payment Type
                        </label>
                        <select
                          className="w-full px-3 py-3 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-300 transition-all"
                          value={fee.payment_type || ""}
                          onChange={(e) => {
                            const updatedFees = studentFees.map((f) =>
                              f.fee_id === fee.fee_id
                                ? { ...f, payment_type: e.target.value }
                                : f
                            );
                            setStudentFees(updatedFees);
                          }}>
                          <option value="" disabled>
                            Select payment type
                          </option>
                          <option value="cash">Cash</option>
                          <option value="card">Card</option>
                          <option value="online">Online Transfer</option>
                          <option value="cheque">Cheque</option>
                        </select>
                      </div>

                      <div className="md:w-32">
                        <button
                          onClick={() => {
                            const value = fee.balance_amount;
                            const updatedFees = studentFees.map((f) =>
                              f.fee_id === fee.fee_id
                                ? { ...f, pay_now: value }
                                : f
                            );
                            handleSubmitSinglePayment(fee);
                          }}
                          className="w-full px-4 py-3 bg-blue-500 hover:bg-blue-100 text-white font-medium rounded-lg transition-colors border border-blue-200 text-sm">
                          Pay
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Summary and Submit Section */}
          {/* {studentFees.some((fee) => fee.pay_now > 0) && (
            <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    Payment Summary
                  </h4>
                  <div className="text-sm text-gray-600">
                    Total to be collected: ₹
                    {studentFees
                      .reduce((sum, fee) => sum + (fee.pay_now || 0), 0)
                      .toLocaleString()}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      const updatedFees = studentFees.map((fee) => ({
                        ...fee,
                        pay_now: 0,
                      }));
                      setStudentFees(updatedFees);
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium rounded-lg transition-colors">
                    Clear All
                  </button>
                  <button
                    onClick={() => {
                      const paymentData = studentFees
                        .filter((f) => f.pay_now > 0)
                        .map((f) => ({
                          fee_id: f.fee_id,
                          amount: f.pay_now,
                          fee_name: f.fee_name,
                        }));
                      console.log("Submitting payment:", paymentData);
                      // Add your payment submission logic here
                    }}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors shadow-sm">
                    Submit Payment
                  </button>
                </div>
              </div>
            </div>
          )} */}

          {/* Empty State */}
          {studentFees.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💰</span>
              </div>
              <h4 className="text-lg font-semibold text-gray-700 mb-2">
                No Fees Found
              </h4>
              <p className="text-gray-500">No fee records available.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
