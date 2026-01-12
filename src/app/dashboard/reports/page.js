// "use client";
// import HikvisionPlayer from "@/lib/HikvisionPlayer";
// import ReactHlsPlayer from "react-hls-player";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";

// import { useState, useEffect } from "react";
// import Button from "@/components/ui/Button";

// export default function Page() {
//   const [startDate, setStartDate] = useState(new Date());

//   // Add at the top of your component
//   const [searchQuery, setSearchQuery] = useState("");
//   const [currentPage, setCurrentPage] = useState(1);

//   const [filters, setFilters] = useState({
//     class: "All Classes",
//     section: "All Sections",
//     transport_fn: "All Transports (FN)",
//     transport_an: "All Transports (AN)",
//   });

//   // Dummy options for standards, sections, and transport modes
//   // Replace these with API data or props as needed
//   const standards = [
//     { standard_id: 1, value: "Class 1" },
//     { standard_id: 2, value: "Class 2" },
//   ];

//   const Trip = [
//     { name: 1, value: "A" },
//     { name: 2, value: "B" },
//   ];

//   const Vehicles = [
//     { name: 1, value: "A" },
//     { name: 2, value: "B" },
//   ];

//   const transport_mode_id = [
//     { transport_type_id: 1, type_name: "Bus" },
//     { transport_type_id: 2, type_name: "Van" },
//   ];

//   const handleFilterChange = (key, value) => {
//     setFilters((prev) => ({
//       ...prev,
//       [key]: value,
//     }));
//     setCurrentPage(1); // reset pagination if necessary
//   };

//   const clearAllFilters = () => {
//     setFilters({});
//     setSearchQuery("");
//     setStartDate(new Date());
//     setCurrentPage(1);
//   };

//   useEffect(() => {
//     // Fetch data based on filters and searchQuery
//     console.log("Filters updated:", filters, searchQuery, startDate);
//   }, [filters, searchQuery, startDate]);

//   return (
//     <div className="flex w-full flex-col mx-auto bg-[#F5F8FF] pb-[10px]">
//       <div className="bg-white rounded-xl p-4 my-6 border border-gray-200 shadow-sm">
//         <div className="flex items-center justify-between mb-4">
//           <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
//           <Button
//             onClick={clearAllFilters}
//             textColor="text-blue-600 hover:text-blue-800 text-sm font-medium"
//             bgColor="bg-trasparent"
//             className="p-1">
//             Clear All
//           </Button>
//         </div>

//         <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 mb-4">
//           {/* Search */}
//           <div className="flex flex-col items-center gap-1">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Date
//             </label>
//             {/* <input
//               type="text"
//               placeholder="e.g. name or admin no"
//               value={searchQuery}
//               onChange={(e) => {
//                 setSearchQuery(e.target.value);
//                 setCurrentPage(1);
//               }}
//               className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-gray-100"
//             /> */}
//             <DatePicker
//               selected={startDate}
//               onChange={(date) => setStartDate(date)}
//               className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-gray-100"
//             />
//           </div>

//           {/* Class Filter */}
//           <div className="flex flex-col items-center gap-1">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Vehicles
//             </label>
//             <select
//               value={filters.vehicles}
//               onChange={(e) => handleFilterChange("class", e.target.value)}
//               className="w-full px-3 py-2 bg-[#e9e9ed] rounded-md focus:outline-none">
//               <option value={"All Classes"}>All Classes</option>
//               {Vehicles.map((standard) => (
//                 <option key={standard.name} value={standard.value}>
//                   {standard.name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* Section Filter */}
//           <div className="flex flex-col items-center gap-1">
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Trip
//             </label>
//             <select
//               value={filters.trip}
//               onChange={(e) => handleFilterChange("section", e.target.value)}
//               className="w-full px-3 py-2 bg-[#e9e9ed] rounded-md focus:outline-none">
//               <option value={"All Sections"}>All Sections</option>
//               {Trip.map((section) => (
//                 <option key={section.name} value={section.value}>
//                   {section.name}
//                 </option>
//               ))}
//             </select>
//           </div>
//         </div>
//       </div>

//       <div className="p-4 bg-white rounded-xl shadow-sm min-h-screen">
//         {/* <h1>Hls player</h1>

//       <ReactHlsPlayer
//         src="https://corsproxy.io/http://hls.theshivgames.com/hls/cam1.m3u8"
//         poster="/images/loginBg.jpg"
//         autoPlay={true}
//         muted={false}
//         controls={true}
//       /> */}
//       </div>
//     </div>
//   );
// }

import React from 'react'

const page = () => {
  return (
    <div>page</div>
  )
}

export default page
