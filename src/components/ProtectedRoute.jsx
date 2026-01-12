"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { portectedRoleRoutes } from "@/services/menuItem";

const publicRoutes = ["/login"];

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const token = useSelector((state) => state.common?.token);
  const userType = useSelector(
    (state) => state.common?.userType
  )?.toLowerCase();

  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const callbackUrl = searchParams.get("callbackUrl");
    const allowedRoutes = portectedRoleRoutes[userType] || [];
    const defaultRoute = allowedRoutes[0] || "/dashboard";

    const isPublic = publicRoutes.includes(pathname);
    const fullPathWithQuery = `${pathname}${
      searchParams.toString() ? "?" + searchParams.toString() : ""
    }`;

    // 1. Not logged in
    if (!token) {
      if (!isPublic) {
        const fullPathWithQuery = `${pathname}${
          searchParams.toString() ? "?" + searchParams.toString() : ""
        }`;
        router.replace(
          `/login?callbackUrl=${encodeURIComponent(fullPathWithQuery)}`
        );
        return;
      }
      setAuthorized(true);
      return;
    }

    // 2. Logged in and on /login → redirect to callbackUrl or default route
    if (pathname === "/login") {
      const isCallbackAllowed =
        callbackUrl &&
        allowedRoutes.some((route) => callbackUrl.startsWith(route));

      const redirectTo = isCallbackAllowed ? callbackUrl : defaultRoute;
      router.replace(redirectTo);
      return;
    }

    // 3. Logged in and accessing an unauthorized route
    const isAllowed = allowedRoutes.some((route) => pathname.startsWith(route));

    if (!isPublic && !isAllowed) {
      router.replace(defaultRoute);
      return;
    }

    // 4. All good
    setAuthorized(true);
  }, [pathname, token, userType, searchParams, router]);

  useEffect(() => {
    const callbackUrl = searchParams.get("callbackUrl");

    // Preserve callbackUrl on login page
    if (pathname === "/login" && !callbackUrl) {
      const historyCallbackUrl = sessionStorage.getItem("callbackUrl");

      if (historyCallbackUrl) {
        router.replace(
          `/login?callbackUrl=${encodeURIComponent(historyCallbackUrl)}`
        );
        return;
      }
    } else if (callbackUrl) {
      sessionStorage.setItem("callbackUrl", callbackUrl);
    }
  }, [pathname, searchParams]);

  if (!authorized) return null;

  return <>{children}</>;
}
