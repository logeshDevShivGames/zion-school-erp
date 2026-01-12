"use client";
import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Plus, X } from "lucide-react";
import ModalWrapper from "@/widgets/ModalWrapper";
import Button from "@/components/ui/Button";
import FormField from "@/components/ui/FormField";
import TextInput from "@/components/ui/TextInput";
import DateInput from "@/components/ui/DateInput";
import { IoAdd } from "react-icons/io5";
import { GrAdd } from "react-icons/gr";
import { useDispatch } from "react-redux";
import { setIsLoader } from "@/redux/slice";
import { post } from "@/lib/apiClient";
import SelectInput from "@/components/ui/SelectInput";
import toast from "react-hot-toast";
import { FaEdit, FaRegEdit } from "react-icons/fa";
import { FaDeleteLeft } from "react-icons/fa6";
import { MdDeleteOutline } from "react-icons/md";
import { RiDeleteBin5Line } from "react-icons/ri";

// Constants and utilities

const EVENT_LEGEND = [
  { type: "holiday", label: "Holiday", color: "bg-red-500" },
  { type: "festive", label: "Festivel", color: "bg-red-500" },
  { type: "exam", label: "Exam", color: "bg-yellow-500" },
  { type: "leave", label: "Leave", color: "bg-purple-500" },
  { type: "working", label: "Working Day", color: "bg-blue-500" },
];

const DAY_TYPE_STYLES = {
  workout: {
    bg: "bg-green-50 border-green-800/30 border",
    badge: "bg-green-100 text-green-700",
    dot: "bg-green-500",
  },
  holiday: {
    bg: "bg-red-50 border-red-800/30 border",
    badge: "bg-red-100 text-red-700",
    dot: "bg-red-500",
  },
  festive: {
    bg: "bg-red-50 border-red-800/30 border",
    badge: "bg-red-100 text-red-700",
    dot: "bg-red-500",
  },
  exam: {
    bg: "bg-yellow-50 border-yellow-800/30 border",
    badge: "bg-yellow-100 text-yellow-700",
    dot: "bg-yellow-500",
  },
  leave: {
    bg: "bg-purple-50 border-purple-800/30 border",
    badge: "bg-purple-100 text-purple-700",
    dot: "bg-purple-500",
  },
  working: {
    bg: "bg-blue-50 border-blue-800/30 border",
    badge: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
  },
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAYS_OF_WEEK = ["SUN", "MON", "TUE", "WED", "THUR", "FRI", "SAT"];

// Calendar utilities
const calendarUtils = {
  generateCalendarDays: (currentDate, events) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = new Date(firstDay);
    startDay.setDate(startDay.getDate() - firstDay.getDay());
    const endDay = new Date(lastDay);
    endDay.setDate(endDay.getDate() + (6 - lastDay.getDay()));

    const days = [];
    const currentDay = new Date(startDay);

    while (currentDay <= endDay) {
      const dayDate = new Date(currentDay);
      const isCurrentMonth = dayDate.getMonth() === month;

      const dayEvents = events.filter(
        (event) =>
          new Date(event.calendar_date)?.getDate() === dayDate.getDate() &&
          new Date(event.calendar_date)?.getMonth() === dayDate.getMonth() &&
          new Date(event.calendar_date)?.getFullYear() === dayDate.getFullYear()
      );

      days.push({ date: dayDate, isCurrentMonth, events: dayEvents });
      currentDay.setDate(currentDay.getDate() + 1);
    }

    return days;
  },

  formatDate: (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  },

  getMonthYearString: (date) => {
    return date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  },

  isToday: (date) => {
    return date.toDateString() === new Date().toDateString();
  },

  navigateMonth: (currentDate, direction) => {
    return new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + direction,
      1
    );
  },
};

// Calendar Header Component
function CalendarHeader({
  currentDate,
  onToday,
  onPrevMonth,
  onNextMonth,
  onMonthSelect,
  onAddEvent,
  showMonthDropdown,
  setShowMonthDropdown,
}) {
  return (
    <div className="mb-6">
      {/* Top Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left Controls */}
        <div className="flex flex-wrap items-center md:gap-2 sm:gap-4">
          <Button className="text-xs" onClick={onToday}>
            Today
          </Button>

          <div className="flex gap-1">
            <button
              onClick={onPrevMonth}
              className="p-2 hover:bg-gray-100 rounded">
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>

            <button
              onClick={onNextMonth}
              className="p-2 hover:bg-gray-100 rounded">
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          <MonthDropdown
            currentDate={currentDate}
            showMonthDropdown={showMonthDropdown}
            setShowMonthDropdown={setShowMonthDropdown}
            onMonthSelect={onMonthSelect}
          />
        </div>

        {/* Center Title (Mobile First) */}
        <h1 className="text-lg sm:text-xl font-semibold text-gray-800 text-center sm:text-left">
          {calendarUtils.getMonthYearString(currentDate)}
        </h1>

        {/* Right Action */}
        <div className="flex justify-end">
          <Button
            onClick={onAddEvent}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            Add Event
          </Button>
        </div>
      </div>
    </div>
  );
}

// Month Dropdown Component
function MonthDropdown({
  currentDate,
  showMonthDropdown,
  setShowMonthDropdown,
  onMonthSelect,
}) {
  return (
    <div className="relative">
      <button
        onClick={() => setShowMonthDropdown(!showMonthDropdown)}
        className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
        {MONTHS[currentDate.getMonth()]}
        <ChevronDown className="w-4 h-4" />
      </button>

      {showMonthDropdown && (
        <div className="absolute z-20 mt-2 w-40 bg-white border border-gray-200 rounded-md shadow-lg">
          {MONTHS.map((month, index) => (
            <button
              key={month}
              onClick={() => {
                onMonthSelect(index);
                setShowMonthDropdown(false);
              }}
              className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 ${
                currentDate.getMonth() === index
                  ? "bg-blue-50 font-semibold"
                  : ""
              }`}>
              {month}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Calendar Day Component
function CalendarDay({ day, onDayClick, onAddEventClick }) {
  const isToday = calendarUtils.isToday(day.date);

  return (
    <div
      className={`md:min-h-32 relative p-2 border-b border-r border-gray-200 cursor-pointer hover:bg-gray-50 ${
        !day.isCurrentMonth ? "bg-gray-50" : ""
      } ${isToday ? "bg-blue-50" : ""}`}
      onClick={() => onDayClick(day)}>
      {day.events.length > 0 && (
        <div className="absolute bottom-0 right-0 grid items-end">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddEventClick(day.date);
            }}
            className=" text-[10px] p-0.5 md:text-lg md:p-1 mr-0.5 mb-0.5 md:mr-1 md:mb-1 text-white bg-gray-400 rounded-full">
            <GrAdd />
          </button>
        </div>
      )}

      <div className="flex justify-between items-start">
        <DayNumber
          date={day.date}
          isCurrentMonth={day.isCurrentMonth}
          isToday={isToday}
        />
        <EventIndicators events={day.events} />
      </div>

      <DayEvents events={day.events} />
    </div>
  );
}

// Day Number Component
function DayNumber({ date, isCurrentMonth, isToday }) {
  return (
    <div
      className={`text-sm font-medium  ${
        isCurrentMonth ? "text-gray-900" : "text-gray-400"
      } ${
        isToday
          ? "bg-blue-600 text-white w-5 h-5 text-[12px] md:text-lg md:w-6 md:h-6 rounded-full flex items-center justify-center"
          : ""
      }`}>
      {date.getDate()}
    </div>
  );
}
const dotColorMap = {
  workout: "bg-green-500",
  holiday: "bg-red-500",
  festive: "bg-red-500",
  exam: "bg-yellow-500",
  leave: "bg-purple-500",
  working: "bg-blue-500",
};

// Event Indicators Component
function EventIndicators({ events }) {
  if (events.length === 0) return null;

  return (
    <div className="flex gap-1">
      {events.slice(0, 2).map((event) => (
        <div
          key={event?.calendar_id}
          className={`w-2 h-2 rounded-full ${
            dotColorMap[event.day_type] || "bg-gray-500"
          }`}
        />
      ))}

      {events.length > 2 && (
        <span className="text-xs text-gray-500">+{events.length - 2}</span>
      )}
    </div>
  );
}

// Day Events Component
function DayEvents({ events }) {
  if (!events?.length) return null;

  return (
    <div className="mt-1 space-y-1 hidden md:block">
      {events.slice(0, 2).map((event) => {
        const styles =
          event.day_type === "workout"
            ? {
                bg: "bg-green-50",
                text: "text-green-800",
                dot: "bg-green-500",
              }
            : ["holiday", "festive"].includes(event.day_type)
            ? {
                bg: "bg-red-50",
                text: "text-red-800",
                dot: "bg-red-500",
              }
            : event.day_type === "exam"
            ? {
                bg: "bg-yellow-50",
                text: "text-yellow-800",
                dot: "bg-yellow-500",
              }
            : event.day_type === "leave"
            ? {
                bg: "bg-purple-50",
                text: "text-purple-800",
                dot: "bg-purple-500",
              }
            : event.day_type === "working"
            ? {
                bg: "bg-blue-50",
                text: "text-blue-800",
                dot: "bg-blue-500",
              }
            : {
                bg: "bg-gray-50",
                text: "text-gray-800",
                dot: "bg-gray-500",
              };

        return (
          <div
            key={event.calendar_id}
            // onClick={(e) => e.stopPropagation()}
            className={`
              flex items-center gap-2
              px-2 py-1.5
              rounded-lg
              ${styles.bg} ${styles.text}
              text-[11px] md:text-md
              font-medium
              shadow-sm
              hover:shadow-md
              transition
              cursor-pointer h-20 
            `}>
            {/* Color dot */}

            {/* Description */}
            <span
              className="
                leading-snug
                line-clamp-2
                break-words
              "
              title={event.description}>
              {event.description || "Event"}
            </span>
          </div>
        );
      })}

      {/* More indicator */}
      {events.length > 2 && (
        <div className="text-[10px] text-gray-500 pl-2">
          +{events.length - 2} more
        </div>
      )}
    </div>
  );
}

export default function FitnessCalendar() {
  const dispatch = useDispatch();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewingEvents, setViewingEvents] = useState([]);
  const [viewingDate, setViewingDate] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);

  const calendarDays = calendarUtils.generateCalendarDays(currentDate, events);

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(calendarUtils.navigateMonth(currentDate, -1));
  };

  const handleNextMonth = () => {
    setCurrentDate(calendarUtils.navigateMonth(currentDate, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleMonthSelect = (monthIndex) => {
    setCurrentDate(new Date(currentDate.getFullYear(), monthIndex, 1));
    setShowMonthDropdown(false);
  };

  // Event handlers
  const handleDayClick = (day) => {
    if (day.events && day.events.length > 0) {
      setViewingEvents(day.events);
      setViewingDate(day.date);
    } else {
      setSelectedDate(day.date);
      setEditingEvent(null);
      setShowEventForm(true);
    }
  };

  const handleAddEventClick = (date) => {
    setSelectedDate(date);
    setEditingEvent(null);
    setShowEventForm(true);
  };

  const handleEditEvent = (event) => {
    if (!event?.calendar_date) {
      toast.error("Cannot edit this event");
      return;
    }

    setEditingEvent(event);
    setSelectedDate(new Date(event.calendar_date));
    setShowEventForm(true);
  };

  const handleDeleteEvent = async (event) => {
    if (!event?.calendar_id) {
      toast.error("Invalid event");
      return;
    }

    try {
      const res = await post("/api/calendar/delete-calendar-info", {
        calendar_id: event.calendar_id,
      });

      if (res.status) {
        toast.success("Event deleted");
        // Update viewing events
        setViewingEvents((prev) =>
          prev.filter((e) => e.calendar_id !== event.calendar_id)
        );
        // Refresh all events
        getEvents();
      } else {
        toast.error("Delete failed");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  function EventLegend() {
    return (
      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-xs justify-center">
        {EVENT_LEGEND.map((item) => (
          <div key={item.type} className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${item.color}`} />
            <span className="text-gray-700">{item.label}</span>
          </div>
        ))}
      </div>
    );
  }

  const handleGlobalAddEvent = () => {
    setSelectedDate(new Date());
    setEditingEvent(null);
    setShowEventForm(true);
  };

  const getEvents = async () => {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/calendar/read-calendar-info");

      if (response.status) {
        setEvents(response.result || []);
      } else {
        toast.error("Failed to load events");
      }
    } catch (err) {
      console.error("Error fetching events:", err);
      toast.error("Failed to load events");
    } finally {
      dispatch(setIsLoader(false));
    }
  };

  useEffect(() => {
    getEvents();
  }, []);

  return (
    <div className="w-full mx-auto p-6 bg-white">
      <CalendarHeader
        currentDate={currentDate}
        onToday={handleToday}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onMonthSelect={handleMonthSelect}
        onAddEvent={handleGlobalAddEvent}
        showMonthDropdown={showMonthDropdown}
        setShowMonthDropdown={setShowMonthDropdown}
      />

      {/* Calendar Grid */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="grid grid-cols-7 bg-gray-50 border border-gray-200">
          {DAYS_OF_WEEK.map((day) => (
            <div
              key={day}
              className="p-3 text-[8px] md:text-xs font-semibold text-gray-500 text-center border border-gray-200">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {calendarDays.map((day, index) => (
            <div
              key={index}
              className={`${index % 7 === 6 ? "border-r-0" : ""}`}>
              <CalendarDay
                day={day}
                onDayClick={handleDayClick}
                onAddEventClick={handleAddEventClick}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="w-full ">
        <EventLegend />
      </div>
      {/* Modals */}
      {showEventForm && selectedDate && (
        <EventForm
          isOpen={true}
          selectedDate={selectedDate}
          editingEvent={editingEvent}
          onClose={() => {
            setShowEventForm(false);
            getEvents();
            setEditingEvent(null);
          }}
        />
      )}

      {viewingEvents.length > 0 && viewingDate && (
        <EventModal
          isOpen={viewingEvents.length > 0}
          onClose={() => {
            setViewingEvents([]);
            setViewingDate(null);
          }}
          viewingDate={viewingDate}
          viewingEvents={viewingEvents}
          onEdit={handleEditEvent}
          onDelete={handleDeleteEvent}
          formatDate={calendarUtils.formatDate}
        />
      )}
    </div>
  );
}

const EventForm = ({ isOpen, selectedDate, editingEvent, onClose }) => {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    type: "holiday",
    description: "",
    date: selectedDate ? new Date(selectedDate) : new Date(),
    academic_year_id: "",
  });

  const [academicYears, setAcademicYears] = useState([]);

  /* -------------------------------------------------------------------------- */
  /*                                   CONFIG                                   */
  /* -------------------------------------------------------------------------- */

  const EVENT_TYPES = [
    { key: "holiday", label: "Holiday" },
    { key: "festive", label: "Festival" },
    { key: "exam", label: "Exam" },
    { key: "leave", label: "Leave" },
    { key: "working", label: "Working" },
  ];

  /* -------------------------------------------------------------------------- */
  /*                                DATE HELPERS                                */
  /* -------------------------------------------------------------------------- */

  const formatDateForInput = (date) => {
    if (!date) return "";
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const parseDateFromInput = (value) => {
    if (!value) return new Date();
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  /* -------------------------------------------------------------------------- */
  /*                                   EFFECTS                                  */
  /* -------------------------------------------------------------------------- */

  useEffect(() => {
    if (editingEvent) {
      setFormData({
        academic_year_id: editingEvent.academic_year_id,
        type: editingEvent.day_type,
        description: editingEvent.description,
        date: new Date(editingEvent.calendar_date),
      });
    } else {
      setFormData({
        type: "holiday",
        description: "",
        date: selectedDate ? new Date(selectedDate) : new Date(),
        academic_year_id: "",
      });
    }
  }, [editingEvent, selectedDate, isOpen]);

  useEffect(() => {
    fetchAcademicYears();
  }, []);

  /* -------------------------------------------------------------------------- */
  /*                                  API CALLS                                 */
  /* -------------------------------------------------------------------------- */

  const fetchAcademicYears = async () => {
    dispatch(setIsLoader(true));
    try {
      const res = await post("/api/academic/read-academicyear");
      if (res.status) {
        setAcademicYears(res.result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      dispatch(setIsLoader(false));
    }
  };

  /* -------------------------------------------------------------------------- */
  /*                                  HANDLERS                                  */
  /* -------------------------------------------------------------------------- */

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.academic_year_id) {
      toast.error("Please select Academic Year");
      return;
    }

    if (!formData.type) {
      toast.error("Please select Event type");
      return;
    }

    if (!formData.description.trim()) {
      toast.error("Please enter description");
      return;
    }

    const payload = {
      academic_year_id: formData.academic_year_id,
      calendar_date: formatDateForInput(formData.date),
      description: formData.description.trim(),
      day_type: formData.type,
    };

    try {
      const res = editingEvent
        ? await post("/api/calendar/update-calendar-info", {
            ...payload,
            calendar_id: editingEvent.calendar_id,
          })
        : await post("/api/calendar/create-calendar-info", payload);

      if (res.status) {
        toast.success(
          editingEvent
            ? "Event updated successfully"
            : "Event added successfully"
        );
        onClose();
      } else {
        toast.error(res.message || "Operation failed");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  if (!isOpen) return null;

  /* -------------------------------------------------------------------------- */
  /*                                    JSX                                     */
  /* -------------------------------------------------------------------------- */

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={`${editingEvent ? "Edit" : "Add"} Event – ${
        formData.date ? formData.date.toDateString() : ""
      }`}>
      <div className="space-y-5">
        {/* Event Type */}
        <div>
          <label className="block text-sm font-medium mb-2">Event Type</label>
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPES.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => handleChange("type", key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition
                  ${
                    formData.type === key
                      ? "bg-blue-100 border border-blue-500 text-blue-700"
                      : "bg-gray-100 hover:bg-gray-200"
                  }`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Academic Year */}
        <FormField label="Academic Year">
          <SelectInput
            value={formData.academic_year_id || ""}
            onChange={(e) => handleChange("academic_year_id", e.target.value)}
            options={[
              { label: "Select Academic Year", value: "", disabled: true },
              ...academicYears.map((x) => ({
                label: x.display_name,
                value: x.academic_year_id,
              })),
            ]}
          />
        </FormField>

        {/* Description */}
        <FormField label="Event Description">
          <TextInput
            value={formData.description || ""}
            onChange={(e) => handleChange("description", e.target.value)}
            placeholder="Eg: Examination Day"
            required
          />
        </FormField>

        {/* Date */}
        <FormField label="Event Date">
          <DateInput
            type="date"
            value={formatDateForInput(formData.date) || ""}
            onChange={(e) =>
              handleChange("date", parseDateFromInput(e.target.value))
            }
            required
          />
        </FormField>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            onClick={onClose}
            bgColor="bg-gray-100"
            textColor="text-gray-800">
            Cancel
          </Button>

          <Button onClick={handleSubmit}>
            {editingEvent ? "Update Event" : "Add Event"}
          </Button>
        </div>
      </div>
    </ModalWrapper>
  );
};

const EventModal = ({
  isOpen,
  onClose,
  viewingDate,
  viewingEvents,
  onEdit,
  onDelete,
  formatDate,
}) => {
  if (!isOpen) return null;

  return (
    <ModalWrapper
      onClose={onClose}
      isOpen={isOpen}
      title={`Event for ${formatDate(viewingDate)}`}>
      <div className="space-y-4">
        {viewingEvents.map((event) => {
          const dayTypeStyles =
            DAY_TYPE_STYLES[event.day_type] || DAY_TYPE_STYLES.working;

          return (
            <div
              key={event.academic_year_id}
              className={`
          ${dayTypeStyles.bg}
          rounded-2xl p-4
          shadow-sm hover:shadow-md
          transition
        `}>
              <div className="flex justify-between items-start gap-4">
                {/* Left content */}
                <div className="space-y-2">
                  {/* Day type */}
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${dayTypeStyles.dot}`}
                    />
                    <span className="text-sm font-semibold text-gray-800 capitalize">
                      {event.description}
                    </span>
                  </div>

                  {/* Description */}
                  <span
                    className={`inline-block px-3 py-1  font-medium rounded-md ${dayTypeStyles.badge}`}>
                    {event.day_type || "No description"}
                  </span>
                </div>

                {/* Delete button */}
                {/* Actions */}
                <div className="flex gap-2">
                  {/* Edit */}
                  <button
                    onClick={() => {
                      onEdit(event);
                      onClose();
                    }}
                    className="p-1.5 rounded-full hover:bg-blue-100 text-blue-600"
                    title="Edit">
                    <FaRegEdit size={20} />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => onDelete(event)}
                    className="p-1.5 rounded-full hover:bg-red-100 text-red-600"
                    title="Delete">
                    <RiDeleteBin5Line size={25} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {viewingEvents.length === 0 && (
          <div className="text-center py-8 text-sm text-gray-400">
            No events available
          </div>
        )}
      </div>

      <div className="flex justify-end pt-4">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
          Close
        </button>
      </div>
    </ModalWrapper>
  );
};
