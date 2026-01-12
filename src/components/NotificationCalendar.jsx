import { LucideCircleArrowLeft, LucideCircleArrowRight } from "lucide-react";
import React, { useState, useEffect } from "react";

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date()); // April 27, 2017
  const [selectedDate, setSelectedDate] = useState(new Date());

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const fullDays = [
    "SUNDAY",
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ];

  // Derive year and month from currentDate
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const getCalendarData = () => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDay = firstDay.getDay();

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const prevMonthDays = [];
    for (let i = prevMonthLastDay - startDay + 1; i <= prevMonthLastDay; i++) {
      prevMonthDays.push(i);
    }

    // Current month days
    const currentMonthDays = Array.from(
      { length: daysInMonth },
      (_, i) => i + 1
    );

    // Next month days to fill 42 slots
    const totalCells = 42;
    const nextCount =
      totalCells - (prevMonthDays.length + currentMonthDays.length);
    const nextMonthDays = Array.from({ length: nextCount }, (_, i) => i + 1);

    return { prevMonthDays, currentMonthDays, nextMonthDays };
  };

  const { prevMonthDays, currentMonthDays, nextMonthDays } = getCalendarData();

  const prevMonth = () => {
    const newDate = new Date(year, month - 1, 1);
    setCurrentDate(newDate);
    // Optionally reset selected date if it's now out of month
  };

  const nextMonth = () => {
    const newDate = new Date(year, month + 1, 1);
    setCurrentDate(newDate);
  };

  const selectMonth = (mIdx) => {
    const newDate = new Date(year, mIdx, 1);
    setCurrentDate(newDate);
  };

  const selectDate = (day, isCurrentMonth = true) => {
    if (!isCurrentMonth) return;
    setSelectedDate(new Date(year, month, day));
  };

  const isSelectedDate = (day) => {
    return (
      selectedDate.getFullYear() === year &&
      selectedDate.getMonth() === month &&
      selectedDate.getDate() === day
    );
  };

  const hasEvent = (day) => {
    // Demo: events on 4 and 27
    return day === 4 || day === 27;
  };

  const getSelectedDayName = () => {
    return fullDays[selectedDate.getDay()];
  };

  return (
    <div className="flex flex-col md:flex-row bg-white rounded-lg shadow-sm overflow-hidden max-w-full text-sm">
      {/* Side Panel */}
      <div className=" bg-indigo-500 text-white p-4 flex flex-col">
        <div className="text-center mb-3">
          <div className="text-3xl md:text-5xl font-bold">
            {selectedDate.getDate()}
          </div>
          <div className="text-base md:text-lg">{getSelectedDayName()}</div>
        </div>

        <div className="mt-2 flex-1">
          <div className="text-sm mb-1">Current Events</div>
          <ul className="list-disc list-inside text-xs mb-2">
            <li>Day 09 Daily CSS Image</li>
          </ul>
          <button className="text-xs underline hover:text-green-200 transition-colors">
            See post events
          </button>
        </div>

        <div className="mt-auto">
          <div className="flex justify-between items-center mb-2">
            <button className="text-sm hover:text-green-200 transition-colors">
              Create Event
            </button>
            <button
              className="w-5 h-5 border border-white rounded-full
                         flex items-center justify-center
                         hover:border-green-200 hover:text-green-200
                         transition-colors">
              <span className="text-lg -mt-1">+</span>
            </button>
          </div>
          <hr className="border-white" />
        </div>
      </div>

      {/* Calendar */}
      <div className="flex-1 p-3 md:p-4 relative overflow-x-auto">
        {/* Header: nav + year */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center space-x-2 text-indigo-300">
            <button onClick={prevMonth} className="p-1 hover:opacity-80">
              <LucideCircleArrowLeft size={20} />
            </button>
            <button onClick={nextMonth} className="p-1 hover:opacity-80">
              <LucideCircleArrowRight size={20} />
            </button>
          </div>
          <div className="text-gray-400 text-xl font-bold">{year}</div>
        </div>

        {/* Months list */}
        <div className="flex overflow-x-auto justify-center space-x-2 mb-2 px-0.5">
          {months.map((m, idx) => (
            <button
              key={idx}
              onClick={() => selectMonth(idx)}
              className={`whitespace-nowrap px-1 py-0.5 text-xs ${
                idx === month
                  ? "text-indigo-600 font-semibold"
                  : "text-gray-500 hover:text-indigo-500"
              } transition-colors`}>
              {m}
            </button>
          ))}
        </div>
        <hr className="border-gray-300 mb-2" />

        {/* Day headings */}
        <div className="grid grid-cols-7 text-gray-500 text-xs font-medium mb-1">
          {daysOfWeek.map((d) => (
            <div key={d} className="text-center">
              {d}
            </div>
          ))}
        </div>

        {/* Dates grid */}
        <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
          {prevMonthDays.map((d) => (
            <div
              key={`prev-${d}`}
              className="text-center text-gray-400 py-1 text-xs">
              {d}
            </div>
          ))}
          {currentMonthDays.map((d) => {
            const selected = isSelectedDate(d);
            return (
              <div key={`cur-${d}`} className="text-center py-1 relative">
                <button
                  onClick={() => selectDate(d, true)}
                  className={`relative w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center mx-auto rounded-full text-xs
                  ${
                    selected ? "bg-indigo-500 text-white" : "hover:bg-gray-100"
                  } transition-colors`}>
                  {d}
                  {hasEvent(d) && (
                    <span
                      className={`absolute bottom-0.5 w-1.5 h-1.5 rounded-full
                      ${selected ? "bg-white" : "bg-blue-600"}`}></span>
                  )}
                </button>
              </div>
            );
          })}
          {nextMonthDays.map((d) => (
            <div
              key={`next-${d}`}
              className="text-center text-gray-400 py-1 text-xs">
              {d}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Calendar;
