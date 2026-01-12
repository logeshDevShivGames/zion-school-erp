import React from "react";

export default function TextArea({
  id,
  name,
  value,
  onChange,
  placeholder = "",
  className = "",
  rows = 4,
  disabled = false,
  required = false,
  ...props
}) {
  return (
    <div className="relative w-full">
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        required={required}
        className={`w-full p-2 border-1 border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-800 ${className} bg-white`}
        aria-label={name || id}
        {...props}></textarea>
    </div>
  );
}
