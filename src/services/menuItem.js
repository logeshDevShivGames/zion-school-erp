import { IoMdHome } from "react-icons/io";
import {
  FaUser,
  FaSchool,
  FaIdCardAlt,
  FaTools,
  FaHandHoldingWater,
} from "react-icons/fa";
import { BsBusFrontFill } from "react-icons/bs";
import { PiBooksBold } from "react-icons/pi";
import { TbMoneybag } from "react-icons/tb";
import { IoNotifications, IoSettings } from "react-icons/io5";
import { FaLock } from "react-icons/fa";
import { BsFillDeviceSsdFill } from "react-icons/bs";

export const navItems = [
  {
    label: "Dashboard",
    icon: <IoMdHome />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Overview",
        route: "/dashboard",
        title: "Dashboard Overview",
        description:
          "Welcome back! Here's what's happening at your school today.",
      },
      { label: "Analytics", route: "/nourl", icon: <FaLock /> },
    ],
  },
  {
    label: "Users",
    icon: <FaUser />,
    roles: ["admin", "superadmin", "moderator"],
    subNav: [
      {
        label: "Students Management",
        route: "/dashboard/students",
        title: "Student Management",
        description:
          "Manage student profiles, attendance, and academic information",
      },
      {
        label: "Staffs Management",
        route: "/dashboard/teachers",
        title: "Staff Management",
        description: "Manage teaching staff, departments, and role assignments",
      },
      {
        label: "Drivers Management",
        route: "/dashboard/driver",
        title: "Driver Management",
        description: "Manage Driver staff and role assignments",
      },
      {
        label: "Users Management",
        route: "/dashboard/users",
        title: "User Management",
        description: "Manage User staff and role assignments",
      },
      {
        label: "Groups Management",
        route: "/dashboard/group",
        title: "Group Management",
        description: "Manage groups and role assignments",
      },
    ],
  },
  {
    label: "Academic",
    icon: <FaSchool />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Attendance Management",
        route: "/dashboard/attendance",
        title: "Attendance Management",
        description:
          "Monitor student attendance, RFID logs, and transport tracking",
      },
      {
        label: "Calendar",
        route: "/dashboard/calendar",
        title: "Calendar ",
        description: "Track, Plan, and Manage All Your School Events",
      },

      { label: "Timetable", route: "/nourl", icon: <FaLock /> },
      { label: "Library", route: "/nourl", icon: <FaLock /> },
      { label: "Assignments", route: "/nourl", icon: <FaLock /> },
      { label: "Examinations", route: "/nourl", icon: <FaLock /> },
      { label: "Results", route: "/nourl", icon: <FaLock /> },
    ],
  },
  {
    label: "Transport",
    icon: <BsBusFrontFill />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Vehicles",
        route: "/dashboard/transport",
        title: "Transport Management",
        description:
          "Monitor bus locations, driver behavior, and student transport",
      },
      {
        label: "Live Tracking",
        route: "/dashboard/transport/livetrack",
        title: "Transport Management",
        description: "Live tracking of buses, routes, and safety metrics",
      },
      {
        label: "Schedule",
        route: "/dashboard/transport/schedule",
        title: "Transport Management",
        description: "Live tracking of buses, routes, and safety metrics",
      },
    ],
  },
  {
    label: "Device",
    icon: <BsFillDeviceSsdFill />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Bus Tracker",
        route: "/dashboard/bus-tracker",
        title: "Bus Tracker Overview",
        description:
          "Monitor school buses in real-time, view their routes, and ensure safe student transportation with live GPS tracking.",
      },
      {
        label: "School Tracker",
        route: "/dashboard/school-tracker",
        title: "School Tracker Overview",
        description:
          "Get a complete overview of all connected school devices, track their activity status, and manage daily operations efficiently.",
      },
      {
        label: "Water Tracker",
        route: "/dashboard/water-tracker",
        title: "Water Tracker Overview",
        description:
          "Track and manage water levels, monitor usage patterns, and ensure optimal water distribution across school facilities.",
      },
      {
        label: "Firmware updates",
        route: "/dashboard/firmware",
        title: "Firmware Overview",
        description:
          "Manage device firmware versions, updates, and deployment across all systems.",
      },
    ],
  },
  {
    label: "Water",
    icon: <FaHandHoldingWater />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Tank",
        route: "/dashboard/water/tank",
        title: "Water Management",
        description:
          "Monitor water consumption, tank levels, and usage patterns",
      },
      {
        label: "Configuration",
        route: "/dashboard/water",
        title: "Water Management",
        description: "Manage water system settings and tank configurations",
      },
    ],
  },
  {
    label: "Reports",
    icon: <PiBooksBold />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Attendance Report",
        route: "/nourl",
        icon: <FaLock />,
        title: "Reports Management",
        description: "Monitor student info, teachers, and usage patterns",
      },
      {
        label: "Academic Report",
        route: "/nourl",
        icon: <FaLock />,
        title: "Reports Management",
        description: "Monitor academic performance and class trends",
      },
      {
        label: "Progress Report",
        route: "/nourl",
        icon: <FaLock />,
        title: "Reports Management",
        description: "Track individual student progress over time",
      },
      {
        label: "Graph Report",
        route: "/nourl",
        icon: <FaLock />,
        title: "Reports Management",
        description: "Visualize academic and operational metrics",
      },
      {
        label: "Library Report",
        route: "/nourl",
        icon: <FaLock />,
        title: "Reports Management",
        description: "Monitor library usage and book lending statistics",
      },
      {
        label: "Transport Report",
        route: "/nourl",
        icon: <FaLock />,
        title: "Reports Management",
        description: "Analyze transport usage, delays, and driver activity",
      },
      {
        label: "Fee Report",
        route: "/nourl",
        icon: <FaLock />,
        title: "Reports Management",
        description:
          "Detailed report on fee collections and outstanding balances",
      },
    ],
  },
  {
    label: "Finance",
    icon: <TbMoneybag />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Fee Management",
        route: "/dashboard/finance",
        title: "Fee Management",
        description: "Manage student fees, dues, and related transactions.",
      },
      {
        label: "Payments",
        route: "/dashboard/finance/payments",
        // icon: <FaLock />,
        title: "Payments",
        description:
          "Access and manage all incoming payment records. (Restricted)",
      },
      {
        label: "Expenses",
        route: "/nourl",
        icon: <FaLock />,
        title: "Expenses",
        description:
          "Track and categorize institutional expenditures. (Restricted)",
      },
    ],
  },
  {
    label: "Communication",
    icon: <IoNotifications />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Notification",
        route: "/dashboard/notifications",
        title: "Notifications Center",
        description:
          "Configure alerts, manage templates, and track delivery status",
      },
      {
        label: "Send Notification",
        route: "/dashboard/notifications/sendnotification",
        title: "Notifications Center",
        description:
          "Send custom messages and alerts to students, staff, or parents",
      },
      { label: "Announcements", route: "/nourl", icon: <FaLock /> },
      { label: "Messages", route: "/nourl", icon: <FaLock /> },
      { label: "Complaint/Feedback", route: "/nourl", icon: <FaLock /> },
    ],
  },
  {
    label: "Settings",
    icon: <IoSettings />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "School Profile",
        route: "/dashboard/settings",
        title: "Settings & Administration",
        description:
          "Configure system settings, manage users, and control access",
      },
      {
        label: "Master Data",
        route: "/dashboard/settings/masterdata",
        title: "Settings & Administration",
        description:
          "Manage foundational data like classes, subjects, and categories",
      },
      {
        label: "User Roles",
        route: "/nourl",
        icon: <FaLock />,
        title: "Settings & Administration",
        description: "Manage user roles and their respective permissions",
      },
      {
        label: "System Settings",
        route: "/dashboard/settings/security",
        title: "Settings & Administration",
        description: "Configure authentication, backup, and security policies",
      },
    ],
  },
  {
    label: "Printing",
    icon: <FaIdCardAlt />,
    roles: ["admin", "superadmin"],
    subNav: [
      {
        label: "Student ID Cards",
        route: "/dashboard/idcard",
        title: "Printing & ID Cards",
        description: "Generate and print ID cards for all students",
      },
      {
        label: "Staff ID Cards",
        route: "/dashboard/idcard/staff",
        title: "Printing & ID Cards",
        description: "Generate and print ID cards for all staff",
      },
      { label: "Certificates", route: "/nourl", icon: <FaLock /> },
      { label: "Reports Cards", route: "/nourl", icon: <FaLock /> },
      { label: "Hall Tickets", route: "/nourl", icon: <FaLock /> },
      { label: "Transfer Certificates", route: "/nourl", icon: <FaLock /> },
    ],
  },
  {
    label: "Utilities",
    icon: <FaTools />,
    roles: ["admin", "superadmin", "moderator"],
    subNav: [
      { label: "Inventory", route: "/nourl", icon: <FaLock /> },
      {
        label: "Reconciliation",
        route: "/dashboard/reconciliation",
        title: "Utilities & Reconciliation",
        description: "Manage inventory and reconcile records across systems",
      },
    ],
  },
];

export const portectedRoleRoutes = {
  admin: [
    "/dashboard",
    "/nourl",
    "/dashboard/students",
    "/dashboard/teachers",
    "/dashboard/driver",
    "/dashboard/users",
    "/dashboard/attendance",
    "/dashboard/water",
    "/dashboard/water/tank",
    "/dashboard/transport",
    "/dashboard/transport/livetrack",
    "/dashboard/notifications",
    "/dashboard/notifications/sendnotification",
    "/dashboard/settings",
    "/dashboard/settings/security",
    "/dashboard/settings/masterdata",
    "/dashboard/settings/masterdata/class",
    "/dashboard/settings/masterdata/section",
    "/dashboard/settings/masterdata/designation",
    "/dashboard/settings/masterdata/department",
    "/dashboard/settings/masterdata/academicyear",
    "/dashboard/idcard",
    "/dashboard/idcard/staff",
    "/dashboard/reconciliation",
    "/dashboard/transport/bus-info",
    "/dashboard/transport/bus-info/travel-analytics",
  ],
  superadmin: [
    "/dashboard",
    "/nourl",
    "/dashboard/students",
    "/dashboard/teachers",
    "/dashboard/driver",
    "/dashboard/users",
    "/dashboard/attendance",
    "/dashboard/water",
    "/dashboard/water/tank",
    "/dashboard/transport",
    "/dashboard/transport/livetrack",
    "/dashboard/notifications",
    "/dashboard/notifications/sendnotification",
    "/dashboard/settings",
    "/dashboard/settings/security",
    "/dashboard/settings/masterdata",
    "/dashboard/settings/masterdata/class",
    "/dashboard/settings/masterdata/section",
    "/dashboard/settings/masterdata/designation",
    "/dashboard/settings/masterdata/department",
    "/dashboard/settings/masterdata/academicyear",
    "/dashboard/idcard",
    "/dashboard/idcard/staff",
    "/dashboard/reconciliation",
    "/dashboard/transport/bus-info",
    "/dashboard/transport/bus-info/travel-analytics",
  ],
  moderator: [
    "/dashboard/students",
    "/dashboard/teachers",
    "/dashboard/driver",
    "/dashboard/users",
    "/dashboard/reconciliation",
    "/nourl",
    "/dashboard/transport/bus-info",
    "/dashboard/transport/bus-info/travel-analytics",
  ],
};
