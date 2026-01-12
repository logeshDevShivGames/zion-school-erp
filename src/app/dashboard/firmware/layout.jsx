"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const tabs = [
  {
    id: "library",
    label: "Firmware Library",
    route: "/dashboard/firmware",
  },
  {
    id: "Update",
    label: "Push Update",
    route: "/dashboard/firmware/push-update",
  },
  {
    id: "Update logs",
    label: "Update logs",
    route: "/dashboard/firmware/update-logs",
  },
];

const Layout = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState("library");

  useEffect(() => {
    const matchedTab = tabs.find((tab) => pathname === tab.route);
    if (matchedTab) {
      setActiveTab(matchedTab.id);
    }
  }, [pathname]);

  return (
    <div>
      <div className="bg-white rounded-xl p-4 my-1 border border-gray-200 shadow-sm">
        <div className="pb-4 md:pb-0 overflow-auto">
          <div className="flex gap-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  router.push(tab.route);
                }}
                className={`py-2 px-2 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Render children below tabs */}
      </div>
      <div>{children}</div>
    </div>
  );
};

export default Layout;
