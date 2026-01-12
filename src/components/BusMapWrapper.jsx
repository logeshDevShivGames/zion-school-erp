// src/components/BusMapWrapper.jsx
"use client";
import dynamic from "next/dynamic";

// Dynamically import BusMap only on client
const BusMap = dynamic(() => import("./BusMap"), { ssr: false });

export default function BusMapWrapper({ bus }) {
  return <BusMap bus={bus} />;
}
