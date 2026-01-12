"use client";
import { useState, useEffect, useRef } from "react";
import { ChevronUp, ChevronDown, Clock } from "lucide-react";

export default function TimePicker({
  id,
  name,
  value = "",
  onChange,
  placeholder = "Select time",
  className = "",
  iconLeft,
  iconRight,
  disabled = false,
  format = "12h", // '12h' or '24h'
  interval = 30, // minutes interval (15, 30, 60)
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(value);
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [period, setPeriod] = useState("AM");
  const dropdownRef = useRef(null);

  // Parse time string to hours, minutes, period
  useEffect(() => {
    if (value) {
      const time = parseTimeString(value);
      setHours(time.hours);
      setMinutes(time.minutes);
      setPeriod(time.period);
      setInternalValue(value);
    } else {
      setHours("");
      setMinutes("");
      setPeriod("AM");
      setInternalValue("");
    }
  }, [value, format]);

  const parseTimeString = (timeStr) => {
    if (!timeStr) return { hours: "", minutes: "", period: "AM" };

    const [time, period] = timeStr.split(" ");
    const [h, m] = time.split(":");

    if (format === "24h") {
      const hourNum = parseInt(h, 10);
      return {
        hours: hourNum > 12 ? (hourNum - 12).toString() : h,
        minutes: m,
        period: hourNum >= 12 ? "PM" : "AM",
      };
    }

    return {
      hours: h,
      minutes: m,
      period: period || "AM",
    };
  };

  const formatTimeString = (h, m, p) => {
    if (!h || !m) return "";

    let hourNum = parseInt(h, 10);

    if (format === "24h") {
      if (p === "PM" && hourNum < 12) hourNum += 12;
      if (p === "AM" && hourNum === 12) hourNum = 0;
      return `${hourNum.toString().padStart(2, "0")}:${m.padStart(2, "0")}`;
    }

    return `${hourNum}:${m.padStart(2, "0")} ${p}`;
  };

  const handleHourChange = (e) => {
    const val = e.target.value;
    if (val === "" || (parseInt(val, 10) >= 1 && parseInt(val, 10) <= 12)) {
      setHours(val);
      if (val.length === 2 && minutes === "") {
        document.getElementById(`${id}-minutes`)?.focus();
      }
    }
  };

  const handleMinuteChange = (e) => {
    const val = e.target.value;
    const maxMinutes = 59;
    const minVal = parseInt(val, 10);

    if (val === "" || (minVal >= 0 && minVal <= maxMinutes)) {
      setMinutes(val.padStart(2, "0").slice(0, 2));
      if (val.length === 2 && format === "12h") {
        document.getElementById(`${id}-period`)?.focus();
      }
    }
  };

  const handlePeriodChange = (e) => {
    setPeriod(e.target.value);
  };

  const incrementHour = () => {
    const currentHour = hours ? parseInt(hours, 10) : 1;
    const newHour = currentHour === 12 ? 1 : currentHour + 1;
    setHours(newHour.toString());
  };

  const decrementHour = () => {
    const currentHour = hours ? parseInt(hours, 10) : 1;
    const newHour = currentHour === 1 ? 12 : currentHour - 1;
    setHours(newHour.toString());
  };

  const incrementMinute = () => {
    const currentMinute = minutes ? parseInt(minutes, 10) : 0;
    const incrementBy = Math.ceil(currentMinute / interval) * interval;
    let newMinute = incrementBy >= 60 ? 0 : incrementBy;
    if (newMinute === currentMinute) newMinute += interval;
    if (newMinute >= 60) newMinute = 0;
    setMinutes(newMinute.toString().padStart(2, "0"));
  };

  const decrementMinute = () => {
    const currentMinute = minutes ? parseInt(minutes, 10) : 0;
    const decrementBy = Math.floor(currentMinute / interval) * interval;
    let newMinute = decrementBy < 0 ? 60 - interval : decrementBy;
    if (newMinute === currentMinute) newMinute -= interval;
    if (newMinute < 0) newMinute = 60 - interval;
    setMinutes(newMinute.toString().padStart(2, "0"));
  };

  // Generate time options for dropdown
  const generateTimeOptions = () => {
    const options = [];
    const totalMinutes = 24 * 60;

    for (let i = 0; i < totalMinutes; i += interval) {
      const hour = Math.floor(i / 60);
      const minute = i % 60;

      if (format === "12h") {
        const displayHour = hour % 12 || 12;
        const period = hour < 12 ? "AM" : "PM";
        const timeString = `${displayHour}:${minute
          .toString()
          .padStart(2, "0")} ${period}`;
        const valueString = `${displayHour}:${minute
          .toString()
          .padStart(2, "0")} ${period}`;
        options.push({ label: timeString, value: valueString });
      } else {
        const timeString = `${hour.toString().padStart(2, "0")}:${minute
          .toString()
          .padStart(2, "0")}`;
        options.push({ label: timeString, value: timeString });
      }
    }

    return options;
  };

  const handleTimeSelect = (timeValue) => {
    onChange(timeValue);
    setIsOpen(false);
  };

  const handleBlur = () => {
    setTimeout(() => {
      if (!dropdownRef.current?.contains(document.activeElement)) {
        setIsOpen(false);
        if (hours && minutes) {
          const formattedTime = formatTimeString(hours, minutes, period);
          if (formattedTime !== value) {
            onChange(formattedTime);
          }
        }
      }
    }, 100);
  };

  const timeOptions = generateTimeOptions();

  // Dynamic padding
  let paddingLeft = iconLeft ? "pl-10" : "pl-3";
  let paddingRight = iconRight || true ? "pr-10" : "pr-3";

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {iconLeft && (
        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black pointer-events-none">
          {iconLeft}
        </span>
      )}

      {/* Input Display */}
      <div
        className={`w-full ${paddingLeft} ${paddingRight} py-2 border-1 border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-800 ${className} bg-white cursor-pointer ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onBlur={handleBlur}
        tabIndex={0}>
        <input
          type="hidden"
          id={id}
          name={name}
          value={internalValue}
          {...props}
        />

        <div className="flex items-center justify-between">
          <span
            className={`${!internalValue ? "text-gray-400" : "text-black"}`}>
            {internalValue || placeholder}
          </span>
          <Clock className="w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Custom Time Picker Dropdown */}
      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1 w-full bg-white border-1 border-gray-200 rounded-lg shadow-lg">
          <div className="p-4">
            {/* Manual Input Section */}
            <div className="mb-4">
              <div className="flex items-center justify-center space-x-4 mb-4">
                {/* Hours */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={incrementHour}
                    className="p-2 hover:bg-gray-100 rounded-lg">
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={hours}
                    onChange={handleHourChange}
                    className="w-16 py-2 text-center text-xl font-semibold border-b-2 border-gray-300 focus:outline-none focus:border-blue-500"
                    placeholder="HH"
                    maxLength={2}
                    id={`${id}-hours`}
                  />
                  <div className="text-xs text-gray-500 mt-1">Hours</div>
                  <button
                    type="button"
                    onClick={decrementHour}
                    className="p-2 hover:bg-gray-100 rounded-lg">
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-2xl font-bold">:</div>

                {/* Minutes */}
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={incrementMinute}
                    className="p-2 hover:bg-gray-100 rounded-lg">
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={minutes}
                    onChange={handleMinuteChange}
                    className="w-16 py-2 text-center text-xl font-semibold border-b-2 border-gray-300 focus:outline-none focus:border-blue-500"
                    placeholder="MM"
                    maxLength={2}
                    id={`${id}-minutes`}
                  />
                  <div className="text-xs text-gray-500 mt-1">Minutes</div>
                  <button
                    type="button"
                    onClick={decrementMinute}
                    className="p-2 hover:bg-gray-100 rounded-lg">
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                {/* AM/PM Selector (only for 12h format) */}
                {format === "12h" && (
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => setPeriod(period === "AM" ? "PM" : "AM")}
                      className="p-2 hover:bg-gray-100 rounded-lg mb-2">
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <select
                      value={period}
                      onChange={handlePeriodChange}
                      className="w-20 py-2 text-center text-xl font-semibold border-b-2 border-gray-300 focus:outline-none focus:border-blue-500"
                      id={`${id}-period`}>
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                    <div className="text-xs text-gray-500 mt-1">Period</div>
                    <button
                      type="button"
                      onClick={() => setPeriod(period === "AM" ? "PM" : "AM")}
                      className="p-2 hover:bg-gray-100 rounded-lg">
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Set Buttons */}
              <div className="flex justify-center space-x-2 mb-4">
                {["Now", "Morning", "Afternoon", "Evening"].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      let time = "";
                      switch (label) {
                        case "Now":
                          const now = new Date();
                          const hours = now.getHours();
                          const minutes = now.getMinutes();
                          if (format === "12h") {
                            const displayHour = hours % 12 || 12;
                            const period = hours < 12 ? "AM" : "PM";
                            time = `${displayHour}:${minutes
                              .toString()
                              .padStart(2, "0")} ${period}`;
                          } else {
                            time = `${hours
                              .toString()
                              .padStart(2, "0")}:${minutes
                              .toString()
                              .padStart(2, "0")}`;
                          }
                          break;
                        case "Morning":
                          time = format === "12h" ? "9:00 AM" : "09:00";
                          break;
                        case "Afternoon":
                          time = format === "12h" ? "2:00 PM" : "14:00";
                          break;
                        case "Evening":
                          time = format === "12h" ? "6:00 PM" : "18:00";
                          break;
                      }
                      handleTimeSelect(time);
                    }}
                    className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="px-2 bg-white text-sm text-gray-500">
                  Or select from list
                </span>
              </div>
            </div>

            {/* Time List Options */}
            <div className="max-h-60 overflow-y-auto">
              <div className="grid grid-cols-3 gap-2">
                {timeOptions.map((option, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleTimeSelect(option.value)}
                    className={`p-2 text-sm rounded-lg transition-colors ${
                      internalValue === option.value
                        ? "bg-blue-100 text-blue-700 border border-blue-300"
                        : "bg-gray-50 hover:bg-gray-100 text-gray-700"
                    }`}>
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                }}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800">
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  if (hours && minutes) {
                    const formattedTime = formatTimeString(
                      hours,
                      minutes,
                      period
                    );
                    onChange(formattedTime);
                  }
                  setIsOpen(false);
                }}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Set Time
              </button>
            </div>
          </div>
        </div>
      )}

      {iconRight && (
        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black pointer-events-none">
          {iconRight}
        </span>
      )}
    </div>
  );
}
