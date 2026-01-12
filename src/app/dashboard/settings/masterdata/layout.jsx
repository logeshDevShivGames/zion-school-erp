"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const tabs = [
  {
    id: "class",
    label: "Classes",
    route: "/dashboard/settings/masterdata",
  },
  {
    id: "section",
    label: "Sections",
    route: "/dashboard/settings/masterdata/section",
  },
  {
    id: "designation",
    label: "Designations",
    route: "/dashboard/settings/masterdata/designation",
  },
  {
    id: "department",
    label: "Departments",
    route: "/dashboard/settings/masterdata/department",
  },
  {
    id: "academicyear",
    label: "Academic Year",
    route: "/dashboard/settings/masterdata/academicyear",
  },
];

const Layout = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState("class");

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
