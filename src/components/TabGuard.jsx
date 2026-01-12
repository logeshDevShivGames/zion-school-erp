"use client";

import { useEffect, useState } from "react";

export default function TabGuard({ children }) {
  const [blocked, setBlocked] = useState(false);
  const [tabId, setTabId] = useState(null);

  useEffect(() => {
    const id = Date.now().toString();
    setTabId(id);
    localStorage.setItem("active-tab", id);

    const handleStorage = (event) => {
      if (event.key === "active-tab" && event.newValue !== id) {
        // Another tab became active
        setBlocked(true);
      }
    };

    const handleBeforeUnload = () => {
      const current = localStorage.getItem("active-tab");
      if (current === id) {
        localStorage.removeItem("active-tab");
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const takeOver = () => {
    if (!tabId) return;
    localStorage.setItem("active-tab", tabId);
    setBlocked(false); 
  };

  if (blocked) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/60">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6 animate-fade-in">
          <h2 className="text-xl font-semibold text-gray-800 text-center">
            This application is already open in another tab.
          </h2>
          <p className="text-gray-600 mt-2 text-center">
            Click the button below to use this tab instead.
          </p>
          <div className="mt-6 flex justify-center">
            <button
              onClick={takeOver}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            >
              Use here instead
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
