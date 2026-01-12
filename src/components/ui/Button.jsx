// src/components/ui/Button.jsx

import React from "react";

const Button = ({
  children,
  onClick,
  className = "",
  bgColor = "bg-primary hover:bg-primary-to",
  textColor = "text-white",
  ...props
}) => {
  const handleMouseDown = (e) => {
    if (!onClick) return;

    e.preventDefault();

    if (e.button === 0 || e.button === 1) {
      onClick();
    }
  };
  return (
    <button
      onMouseDown={handleMouseDown}
      className={`${className} py-2.5 px-5 flex items-center justify-center gap-2  rounded-lg cursor-pointer  ${bgColor} ${textColor} `}
      {...props}>
      {children}
    </button>
  );
};

export default Button;
