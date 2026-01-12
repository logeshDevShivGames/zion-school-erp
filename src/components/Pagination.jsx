"use client";
import React from "react";

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  perPage,
  setPerPage,
  className,
}) => {
  const getVisiblePages = () => {
    let pages = [];

    if (currentPage === 1) {
      pages = [null, 1, totalPages > 1 ? 2 : null];
    } else if (currentPage === totalPages) {
      pages = [totalPages - 1, totalPages, null];
    } else {
      pages = [currentPage - 1, currentPage, currentPage + 1];
    }

    return pages;
  };

  return (
    <div
      className={`flex items-center justify-between flex-col sm:flex-row gap-4 px-4 py-3 border-t border-gray-200 ${className}`}>
      {/* Per Page Selector */}
      <div className="flex items-center ">
        <select
          value={perPage}
          onChange={(e) => setPerPage(Number(e.target.value))}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm pr-8">
          {[5, 10, 25, 50, 100].map((size) => (
            <option key={size} value={size}>
              {size} per page
            </option>
          ))}
        </select>
      </div>

      {/* Page Numbers + Navigation */}
      <div className="flex items-center  space-x-2">
        {/* Previous Button */}
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="px-3 py-1 text-sm text-gray-800 bg-gray-200 hover:bg-gray-100 rounded disabled:opacity-50 font-medium">
          Previous
        </button>

        {/* Show exactly 3 slots */}
        {getVisiblePages().map((page, index) =>
          page ? (
            <button
              key={index}
              onClick={() => onPageChange(page)}
              className={`px-3 py-1 text-sm rounded ${
                currentPage === page
                  ? "bg-primary-to text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}>
              {page}
            </button>
          ) : (
            <div
              key={index}
              className="px-3 py-1 text-sm rounded text-gray-400  ">
              -
            </div>
          )
        )}

        {/* Next Button */}
        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="px-3 py-1 text-sm text-gray-800 bg-gray-200 hover:bg-gray-100 rounded disabled:opacity-50 font-medium">
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
