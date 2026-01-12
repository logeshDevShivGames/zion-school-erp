"use client";
import Link from "next/link";

export default function nourl() {
  console.log("not working");
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center bg-black">
      <h1 className="text-6xl font-normal text-white">404</h1>
      <p className="mt-4 text-lg text-gray-400">
        Sorry, this page could not be found.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 px-6 py-3 bg-white text-black rounded-lg shadow hover:bg-blue-700 transition">
        Back to Home
      </Link>
    </div>
  );
}
