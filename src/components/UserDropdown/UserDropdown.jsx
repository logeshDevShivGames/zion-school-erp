"use client";

import { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { setUserType, resetState } from "@/redux/slice";
import { LogOut, User, ChevronDown } from "lucide-react";
import { post } from "@/lib/apiClient";
import toast from "react-hot-toast";
const roles = [
  { label: "Admin", value: "Admin" },
  { label: "Instructor", value: "Instructor" },
  { label: "Learner", value: "Learner" },
];

export default function UserDropdown() {
  const dropdownRef = useRef(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [errors, setErrors] = useState("");
  const userType = useSelector((state) => state.common.userType);
  const dispatch = useDispatch();
  const router = useRouter();
  const token = useSelector((state) => state.common.token);
  const userDetails = useSelector((state) => state.common.user);
  // console.log(userDetails)

  const handleRadioChange = (e) => {
    dispatch(setUserType(e.target.value));
  };

  const handleMenu = async (route) => {
    if (route === "/login") {
      try {
        const response = await post("/api/auth/logout", {
          token,
        });

        const { status, message } = response;

        if (status === "success") {
          localStorage.clear();
          dispatch(resetState());
          toast.success(message);
        } else {
          toast.error(response.message);

          throw new Error("Logout response invalid");
        }
      } catch (err) {
        console.error("Logout error:", err);

        setErrors((prev) => ({
          ...prev,
          general:
            err?.response?.data?.message || "Logout failed. Please try again.",
        }));
        toast.error(err?.response?.data?.message);

        // Optional: return early or handle differently on error
        return;
      }
    } else {
      router.push(route);
    }

    localStorage.clear();
    dispatch(resetState());
    router.push(route);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        type="button"
        className="flex items-center gap-3 rounded-full px-2 py-1 md:px-3 md:py-2 bg-white shadow-sm hover:shadow-md transition border border-gray-200">
        <img
          src="https://media.istockphoto.com/id/1300845620/vector/user-icon-flat-isolated-on-white-background-user-symbol-vector-illustration.jpg?s=612x612&w=0&k=20&c=yBeyba0hUkh14_jgv1OKqIH0CCSWU_4ckRkAoy2p73o="
          alt="User Avatar"
          className="w-9 h-9 rounded-full border border-gray-300 object-cover "
        />
        <div className="hidden sm:flex flex-col  text-left">
          <div className="text-sm font-semibold text-gray-900">
            {userDetails?.username}
          </div>
          <div className="text-xs text-gray-500 capitalize">
            {userDetails?.role}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gray-500 transition-transform ${
            dropdownOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white shadow-lg border border-gray-100 z-50 p-4">
          {/* <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 mb-3">
              Switch Role
            </p>
            {roles.map((role) => (
              <label
                key={role.value}
                htmlFor={role.value}
                className={`flex items-center gap-2 cursor-pointer rounded-lg px-3 py-2 transition ${
                  userType === role.value
                    ? "bg-blue-50 border border-blue-200"
                    : "hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  id={role.value}
                  name="role"
                  value={role.value}
                  checked={userType === role.value}
                  onChange={handleRadioChange}
                  className="text-blue-500 focus:ring-blue-400"
                />
                <span className="text-sm">{role.label}</span>
              </label>
            ))}
          </div> */}

          {/* <hr className="my-3 border-gray-200" /> */}

          <div
            // onClick={() => handleMenu("/profile")}
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-gray-50 cursor-pointer transition">
            <User className="w-4 h-4 text-gray-500" />
            My Profile
          </div>

          <div
            onClick={() => handleMenu("/login")}
            className="mt-2 flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-lg bg-primary text-white hover:bg-primary-to cursor-pointer transition">
            <LogOut className="w-4 h-4" />
            Log out
          </div>
        </div>
      )}
    </div>
  );
}
