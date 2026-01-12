"use client";

import { setToken } from "@/redux/slice";
import { useState, useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";

const RefreshWarning = () => {
  const [showModal, setShowModal] = useState(false);
  const [reloadConfirmed, setReloadConfirmed] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const dispatch = useDispatch()

  const handleBeforeUnload = useCallback(
    (e) => {
      if (!reloadConfirmed) {
        e.preventDefault();
        e.returnValue = "";
      }
    },
    [reloadConfirmed]
  );

  useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [handleBeforeUnload]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isRefreshKey =
        e.key === "F5" ||
        (e.key.toLowerCase() === "r" && (e.ctrlKey || e.metaKey));
      if (isRefreshKey) {
        e.preventDefault();
        openModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openModal = () => {
    setShowModal(true);
    setTimeout(() => setAnimateIn(true), 10); // trigger animation on next tick
  };

  const closeModal = () => {
    setAnimateIn(false);
    setTimeout(() => setShowModal(false), 300); // match duration of transition
  };

  const confirmReload = () => {
    setReloadConfirmed(true);

    // Remove beforeunload listener before reload
    window.removeEventListener("beforeunload", handleBeforeUnload);

    closeModal();
    dispatch(setToken(''))

    // Wait for animation to finish, then reload
    setTimeout(() => {
      window.location.reload();
    }, 300);
  };

  const cancelReload = () => {
    closeModal();
  };

  if (!showModal) return null;

  return (
    <div className="fixed inset-0  bg-opacity-40 backdrop-blur-sm flex justify-center items-center z-50">
      <div
        className={`
          bg-white rounded-lg shadow-lg max-w-md w-full p-6 mx-4
          transform transition-all duration-300 ease-out
          ${animateIn ? "opacity-100 scale-100" : "opacity-0 scale-95"}
        `}
      >
        <p className="text-gray-800 text-center text-lg font-medium">
          Refreshing the page will log you out. Are you sure?
        </p>
        <div className="mt-6 flex justify-center space-x-4">
          <button
            onClick={confirmReload}
            className="px-5 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Yes, Refresh
          </button>
          <button
            onClick={cancelReload}
            className="px-5 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default RefreshWarning;
