import React from "react";

export default function DateInput({
  id,
  name,
  value,
  onChange,
  placeholder,
  className = "",
  iconRight,
  ...props
}) {
  const paddingClass = iconRight ? "pr-10" : "";

  return (
    <div className="relative w-full">
      <input
        id={id}
        name={name}
        type="date"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={` ${paddingClass} w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-800 bg-white ${className}`}
        aria-label={name || id}
        {...props}
      />
      {iconRight && (
        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black pointer-events-none">
          {iconRight}
        </span>
      )}
    </div>
  );
}
