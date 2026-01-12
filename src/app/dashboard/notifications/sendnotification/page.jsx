"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import TextInput from "@/components/ui/TextInput";
import FormField from "@/components/ui/FormField";
import Pagination from "@/components/Pagination";
import { IoClose } from "react-icons/io5";
import { get, post } from "@/lib/apiClient";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import TextArea from "@/components/ui/TextArea";
import ModalWrapper from "@/widgets/ModalWrapper";
import { Eye } from "lucide-react";

const sampleNotifications = [
  {
    id: 1,
    title: "School Reopening",
    message:
      "School will reopen on October 16th. Please ensure uniforms are ready.",
    date: "2025-10-10T10:30:00Z",
  },
  {
    id: 2,
    title: "Parent-Teacher Meeting",
    message: "The PTM is scheduled for October 20th from 9 AM to 12 PM.",
    date: "2025-10-09T14:15:00Z",
  },
  {
    id: 3,
    title: "Exam Timetable",
    message: "The mid-term exam timetable is available on the student portal.",
    date: "2025-10-08T08:00:00Z",
  },
  {
    id: 4,
    title: "Bus Delay",
    message:
      "Today's morning bus will be delayed by 15 minutes due to road work.",
    date: "2025-10-07T07:30:00Z",
  },
  {
    id: 5,
    title: "Holiday Announcement",
    message: "School will be closed on October 21st for a public holiday.",
    date: "2025-10-05T13:45:00Z",
  },
];

const NotificationPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [isNotificationRecipient, setIsNotificationRecipient] = useState(false);
  const [notificationRecipient, setNotificationRecipient] = useState([]);

  const fetchNotifications = async () => {
    try {
      const res = await get("/api/communication/read-parents-notifications"); // example endpoint
      if (res.status) {
        setNotifications(res.result || []);
      } else {
        throw new Error("Invalid response");
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // setNotifications(sampleNotifications);
  }, []);

  const filteredData = useMemo(() => {
    return notifications.filter((item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [notifications, searchQuery]);

  const paginatedData = filteredData.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const getStatusColor = (status) => {
    return status === "not"
      ? "bg-red-500/20 text-red-700 border-red-300"
      : status === "onprocessing"
      ? "bg-yellow-500/20 text-yellow-700 border-yellow-300"
      : "bg-green-500/20 text-green-700 border-green-300";
  };

  return (
    <div>
      {/* Filter */}
      <div className="bg-white rounded-xl p-4 mb-6 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
          <Button
            onClick={() => setSearchQuery("")}
            textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
            bgColor="bg-transparent">
            Clear All
          </Button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,_minmax(266px,_1fr))] gap-4 mb-4">
          <FormField id="search" label="Search">
            <TextInput
              id="search"
              value={searchQuery}
              placeholder="Search title..."
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="!bg-[#e9e9ed] !border-gray-300"
            />
          </FormField>
        </div>
      </div>

      {/* Notification Table */}
      <div className="bg-white rounded-lg border border-gray-200 mb-4">
        <div className="flex items-center justify-between flex-col gap-1 sm:flex-row p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Sent Notifications
          </h2>
          <div className="flex justify-between items-center gap-2 text-sm text-gray-600">
            <Button onClick={() => setIsModalOpen(true)}>
              Send Notification
            </Button>
            <div>
              Showing {(currentPage - 1) * perPage + 1} -{" "}
              {Math.min(currentPage * perPage, filteredData.length)} of{" "}
              {filteredData.length}
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  S.No
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Title
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Message
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Sent On
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Number of Recipients
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Recipients
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedData.map((data, index) => (
                <tr key={data.id}>
                  <td className="px-4 py-4 text-center text-sm text-gray-900">
                    {index + 1 + (currentPage - 1) * perPage}
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-gray-900">
                    {data.title}
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-gray-900">
                    {data.message}
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-gray-900">
                    {/* {new Date(data.sent_on).toLocaleString()} */}
                    {data?.sent_on}
                  </td>
                  <td className="px-4 py-4 text-center text-sm text-gray-900 flex justify-center">
                    <div
                      className={`mt-2 px-4 py-1 rounded-full flex justify-center w-fit border font-semibold text-sm ${getStatusColor(
                        data?.status
                      )}`}>
                      {data?.status}
                    </div>
                  </td>

                  <td className="px-4 py-4 text-sm text-center text-gray-900">
                    {data.students?.length}
                  </td>
                  <td>
                    <div className="flex justify-center ">
                      <Button
                        className="!px-3 !py-1.5"
                        onClick={() => {
                          setIsNotificationRecipient(true);
                          setNotificationRecipient(data?.students);
                        }}>
                        View
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-gray-500">
                    No Notifications Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={Math.ceil(filteredData.length / perPage)}
          onPageChange={setCurrentPage}
          perPage={perPage}
          setPerPage={setPerPage}
        />
      </div>

      {isModalOpen && (
        <NotificationModal
          onClose={() => setIsModalOpen(false)}
          onSend={() => {
            fetchNotifications();
            setIsModalOpen(false);
          }}
        />
      )}

      {isNotificationRecipient && (
        <NotificationRecipient
          students={notificationRecipient}
          onClose={() => {
            setIsNotificationRecipient(false);
            setNotificationRecipient([]);
          }}
        />
      )}
    </div>
  );
};

export default NotificationPage;

const NotificationModal = ({ onClose, onSend }) => {
  const dispatch = useDispatch();
  const [studentsData, setStudentsData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]); // chips
  const [formData, setFormData] = useState({
    title: "",
    message: "",
  });
  const [isFocused, setIsFocused] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setSearchQuery]);

  useEffect(() => {
    getStudents();
  }, []);

  const getStudents = async () => {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/student/read-all-student");
      dispatch(setIsLoader(false));

      if (response.status) {
        setStudentsData(response.result || []);
      }
    } catch (err) {
      dispatch(setIsLoader(false));
      console.error("Error fetching students:", err);
    }
  };

  // Filter students by search text
  const filteredStudents = studentsData.filter((student) => {
    const name = student?.full_name || "";
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Add student as chip
  const handleSelectStudent = (student) => {
    if (!selectedStudents.some((s) => s.student_id === student.student_id)) {
      setSelectedStudents((prev) => [...prev, student]);
    }
  };

  // Remove chip
  const removeStudentChip = (id) => {
    setSelectedStudents((prev) => prev.filter((s) => s.student_id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (selectedStudents.length === 0)
      return toast.error("Select at least one student.");

    if (!formData.title || !formData.message)
      return toast.error("Title & message are required.");

    const payload = {
      student_ids: selectedStudents.map((s) => s.student_id),
      title: formData.title,
      body: formData.message,
    };

    try {
      const response = await post("/api/communication/notify-parents", payload);

      if (response.status) {
        toast.success("Notification sent!");
        onSend();
      } else {
        toast.error(response.message || "Failed to send.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error sending notification.");
    }
  };

  return (
    <ModalWrapper
      isOpen={true}
      onClose={onClose}
      title={"Send Notification"}
      width="w-3/4 sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3">
      <form onSubmit={handleSubmit} className="space-y-6 mt-2">
        {/* Search Student */}
        <div className="relative" ref={dropdownRef}>
          <FormField id={"search"} label={"Search Students"}>
            <TextInput
              placeholder="Search by student name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsFocused(true)}
            />
          </FormField>

          {/* Dropdown */}
          {isFocused && (
            <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl max-h-56 overflow-y-auto p-2 z-50 animate-slideDown">
              {filteredStudents.length === 0 ? (
                <p className="text-sm text-gray-400 p-3 text-center">
                  No students found
                </p>
              ) : (
                filteredStudents.map((student) => (
                  <div
                    key={student.student_id}
                    onClick={() => {
                      handleSelectStudent(student);
                      setIsFocused(false);
                      setSearchQuery("");
                    }}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer transition-all">
                    {/* Student Image */}
                    <img
                      src={student?.photo_url || "/default-avatar.png"}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover border"
                    />

                    {/* Student Info */}
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-900">
                        {student.full_name}
                      </span>
                      <span className="text-xs text-gray-500">
                        {student.standard_value} – {student.section_value}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Selected Chips */}
        {selectedStudents.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedStudents.map((s) => (
              <div
                key={s.student_id}
                className="flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1.5 rounded-full shadow-sm border border-blue-200">
                <img
                  src={s?.photo_url || "/default-avatar.png"}
                  className="w-7 h-7 rounded-full object-cover border"
                  alt=""
                />

                <span className="text-sm font-medium">{s.full_name}</span>

                <button
                  type="button"
                  onClick={() => removeStudentChip(s.student_id)}
                  className="text-blue-500 hover:text-blue-700 font-bold">
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Title */}
        <FormField id="title" label="Title">
          <TextInput
            placeholder="Enter title"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
          />
        </FormField>

        {/* Message */}
        <FormField id="message" label="Message">
          <TextArea
            placeholder="Enter message"
            value={formData.message}
            onChange={(e) =>
              setFormData({ ...formData, message: e.target.value })
            }
            rows={4}
          />
        </FormField>

        {/* Buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            onClick={onClose}
            textColor="text-gray-600"
            bgColor="bg-gray-100 hover:bg-gray-200"
            className=" w-28 rounded-xl ">
            Cancel
          </Button>

          <Button type="submit" className="w-28 rounded-xl">
            Send
          </Button>
        </div>
      </form>
    </ModalWrapper>
  );
};

const NotificationRecipient = ({ students, onClose, onSend }) => {
  return (
    <ModalWrapper
      isOpen={true}
      onClose={onClose}
      title={"Recipients"}
      width="w-3/4 sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3">
      {/* Container */}
      <div className="">
        {/* Count */}
        <p className="text-sm text-gray-500 mb-2">
          Total Recipients:{" "}
          <span className="font-medium">{students?.length}</span>
        </p>

        {/* List */}
        <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
          {students?.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-6">
              No students available
            </p>
          ) : (
            students.map((stu) => (
              <div
                key={stu.id}
                className="flex items-center gap-4 p-3 rounded-xl border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <img
                    src={stu.photo_url || "/default-avatar.png"}
                    alt=""
                    className="w-14 h-14 rounded-full object-cover border border-gray-500"
                  />
                </div>

                {/* Info */}
                <div className="flex flex-col">
                  <span className="text-gray-900 font-semibold text-sm">
                    {stu.name}
                  </span>

                  <span className="text-gray-600 text-xs">
                    {stu.class_section}
                  </span>

                  {stu.roll_no && (
                    <span className="text-gray-400 text-xs">
                      Roll No: {stu.roll_no}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end mt-6 gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium">
          Close
        </button>

        {/* <button
          onClick={onSend}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
        >
          Send Notification
        </button> */}
      </div>
    </ModalWrapper>
  );
};
