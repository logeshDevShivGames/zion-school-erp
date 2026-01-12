import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function TextInput({
  id,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  className = "",
  iconLeft,
  iconRight,
  ...props
}) {
  const isPassword = type === "password";
  const [showPassword, setShowPassword] = useState(false);
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  // Dynamic padding
  let paddingLeft = iconLeft ? "pl-10" : "pl-3";
  let paddingRight = iconRight || isPassword ? "pr-10" : "pr-3";

  return (
    <div className="relative w-full">
      {iconLeft && (
        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black pointer-events-none">
          {iconLeft}
        </span>
      )}

      <input
        id={id}
        name={name}
        type={inputType}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full ${paddingLeft} ${paddingRight} py-2 border-1 border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-800 ${className} bg-white`}
        aria-label={name || id}
        {...props}
      />

      {iconRight && (
        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-black pointer-events-none">
          {iconRight}
        </span>
      )}

      {isPassword && (
        <span
          className={`absolute top-1/2 transform -translate-y-1/2 text-black cursor-pointer ${
            iconRight ? "right-10" : "right-3"
          }`}
          onClick={() => setShowPassword((prev) => !prev)}>
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      )}
    </div>
  );
}
