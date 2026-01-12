"use client";

import React from "react";
import Button from "@/components/ui/Button";
import { IoClose } from "react-icons/io5";

export default function ModalWrapper({
  isOpen,
  title,
  children,
  onClose,
  width = "w-3/4 sm:w-3/4 md:w-2/3 lg:w-1/2 xl:w-1/3",
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[1000] 
      bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true">
      <div className={` rounded-2xl shadow-xl ${width} animate-fadeIn`}>
        {/* Header */}
        <div
          className="flex justify-between items-center px-6 py-4 
          bg-gradient-to-r from-primary to-primary-to
          backdrop-blur-md rounded-t-2xl border-b border-gray-200">
          <h2 className="text-xl font-bold text-white">{title}</h2>

          <Button
            bgColor="bg-transparent"
            onClick={onClose}
            textColor="text-white hover:text-gray-200"
            className="!p-0">
            <IoClose size={24} />
          </Button>
        </div>

        {/* Content (form or child UI) */}
        <div className="bg-white  rounded-b-2xl p-6 "> {children}</div>
      </div>
    </div>
  );
}
