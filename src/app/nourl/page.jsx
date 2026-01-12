import React from "react";
import { HiOutlineExclamationTriangle } from "react-icons/hi2";
import Link from "next/link";

const UnderDevelopmentPage = () => {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden bg-gradient-to-tr from-indigo-100 via-white to-gray-200">
      {/* Background animation blobs */}
      {/* <div className="absolute top-0 left-0 w-72 h-72 bg-indigo-300 opacity-30 rounded-full mix-blend-multiply filter blur-2xl animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-purple-300 opacity-30 rounded-full mix-blend-multiply filter blur-2xl animate-blob"></div>
      <div className="absolute top-1/2 left-1/3 w-72 h-72 bg-pink-300 opacity-30 rounded-full mix-blend-multiply filter blur-2xl animate-blob animation-delay-4000"></div> */}

      {/* Content container */}
      <div className="max-w-md w-full text-center animate-fade-in relative z-10">
        {/* Icon */}
        <div className="mb-6 animate-pulse">
          <HiOutlineExclamationTriangle className="w-20 h-20 mx-auto text-indigo-500" />
        </div>

        {/* Heading */}
        <h1 className="text-3xl font-semibold text-gray-800 mb-2">
          Coming in Version 2.0 🚀
        </h1>
        <p className="text-gray-600 mb-6">
          This feature is not available yet. We're working hard to roll it out
          in our next major update. Stay tuned!
        </p>

        {/* Tag or Pill */}
        <div className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1 rounded-full text-sm font-medium mb-6">
          ⏳ Feature in progress
        </div>

        {/* Back to Home Button */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-block bg-indigo-500 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-indigo-600 transition-transform transform hover:scale-105">
            ← Back to Home
          </Link>
        </div>

        {/* Optional Contact CTA */}
        <div className="text-sm text-gray-400">
          Have questions?{" "}
          <a
            href="mailto:shivgames@theshivgames.com"
            className="text-indigo-500 hover:underline">
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
};

export default UnderDevelopmentPage;
