"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { setUser, setToken, resetState } from "@/redux/slice";
import { post } from "@/lib/apiClient";

export default function AuthProvider({ children }) {
  const [checking, setChecking] = useState(true);
  const dispatch = useDispatch();
  const router = useRouter();

  useEffect(() => {
    const autoLogin = async () => {
      try {
        const root = JSON.parse(localStorage.getItem("persist:root") || "{}");
        const common = JSON.parse(root.common || "{}");
        const token = common.token;
        console.log('token', token)
        if (!token) return cleanUp();

        const res = await post(
          "/api/auth/auto-login",
          {},
          { headers: { token } }
        );
        if (res?.status === "success") {

          setChecking(false); // ✅ Allow app to render
        } else {
          cleanUp();
        }
      } catch (err) {
        console.error("Auto-login failed:", err);
        cleanUp();
      }
    };

    autoLogin();
  }, []);

  const cleanUp = () => {
    dispatch(resetState());
    localStorage.clear();
    router.replace("/login");
    setChecking(false); // ✅ Allow app to render
  };

  if (checking)
    return (
      <div className="fixed inset-0 z-1000 flex items-center justify-center bg-black/30 backdrop-blur-sm">
        <div className="text-center">
          <div className="flex justify-center items-center h-full">
            <div className="w-8 h-8 border-3 border-t-4 border-gray-100 border-t-blue-500 rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    );

  return children;
}