"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { get } from "@/lib/apiClient";
import { useDispatch, useSelector } from "react-redux";
import { setUserType, resetState } from "@/redux/slice";

import { IoNotifications } from "react-icons/io5";

import { FaLock } from "react-icons/fa6";
import UserDropdown from "../UserDropdown/UserDropdown";
import { setSideBarOpen } from "@/redux/slice";
import { IoChevronForward, IoChevronDown } from "react-icons/io5";
import { navItems } from "@/services/menuItem";
import Link from "next/link";
import Button from "../ui/Button";

export default function NavLayout({ children }) {
  const dispatch = useDispatch();
  const isToggle = useSelector((state) => state.common.sideBarOpen);
  const router = useRouter();
  const userType = useSelector((state) => state.common.userType);
  const websiteLogo = useSelector((state) => state.common.websiteLogo);
  const faviconLogo = useSelector((state) => state.common.faviconLogo);

  console.log(faviconLogo);

  const navigationData = navItems.filter((x) =>
    x.roles.includes(userType.toLowerCase())
  );

  const pathname = usePathname();
  const { matchedItem, matchedSubItem } = findActiveMenuItem(
    pathname,
    navigationData
  );
  const [openMenus, setOpenMenus] = useState({}); // Track open/close

  const { title, description } = usePageMetadata();

  useEffect(() => {
    const getBreakpoint = () =>
      window.innerWidth <= 1023 ? "mobile" : "desktop";

    let currentBreakpoint = getBreakpoint();

    const handleResize = () => {
      const newBreakpoint = getBreakpoint();

      // ✅ Only run when breakpoint actually changes
      if (newBreakpoint !== currentBreakpoint) {
        currentBreakpoint = newBreakpoint;

        if (newBreakpoint === "mobile") {
          dispatch(setSideBarOpen(false));
        } else {
          dispatch(setSideBarOpen(true));
        }
      }
    };

    handleResize(); // initial
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, [dispatch]);

  useEffect(() => {
    const applyBodyScroll = () => {
      const isMobile = window.innerWidth <= 1023;

      if (isMobile && isToggle) {
        // 🔒 mobile + sidebar open
        document.body.style.overflow = "hidden";
        document.body.style.touchAction = "none";
      } else {
        // 🔓 desktop OR sidebar closed
        document.body.style.overflow = "";
        document.body.style.touchAction = "";
      }
    };

    applyBodyScroll(); // run immediately

    window.addEventListener("resize", applyBodyScroll);

    return () => {
      window.removeEventListener("resize", applyBodyScroll);
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    };
  }, [isToggle]);

  const handleToggle = () => {
    dispatch(setSideBarOpen(!isToggle));
  };

  // const handleMenu = (route) => {
  //   if (route == "/login") {
  //     router.push(route);
  //     localStorage.clear();
  //     dispatch(resetState());
  //   } else {
  //     router.push(route);
  //   }

  //   if (window.innerWidth < 1024) {
  //     dispatch(setSideBarOpen(false));
  //   }
  // };

  const toggleSubMenu = (item) => {
    dispatch(setSideBarOpen(true));

    setOpenMenus((prev) => {
      const isCurrentlyOpen = prev[item.label];
      const newState = Object.keys(prev).reduce((acc, key) => {
        console.log("acc", acc, key);
        acc[key] = false;
        return acc;
      }, {});
      return {
        ...newState,
        [item.label]: !isCurrentlyOpen,
      };
    });
  };

  function usePageMetadata() {
    const pathname = usePathname();

    let matchedSubItem = null;
    let matchedItem = null;
    let maxLength = 0;

    for (const item of navigationData) {
      for (const subItem of item.subNav || []) {
        const route = subItem.route;
        if (pathname === route || pathname.startsWith(route + "/")) {
          if (route.length > maxLength) {
            matchedItem = item;
            matchedSubItem = subItem;
            maxLength = route.length;
          }
        }
      }
    }

    if (matchedSubItem) {
      return {
        title: matchedSubItem.title || matchedItem.label,
        description: matchedSubItem.description || "",
      };
    }

    // Fallback
    return {
      title: "Dashboard",
      description:
        "Welcome back! Here's what's happening at your school today.",
    };
  }

  function findActiveMenuItem(pathname, navItems) {
    let matchedItem = null;
    let matchedSubItem = null;
    let maxLength = 0;

    navItems.forEach((item) => {
      item.subNav?.forEach((subItem) => {
        const route = subItem.route;
        if (pathname === route || pathname.startsWith(route + "/")) {
          if (route.length > maxLength) {
            matchedItem = item;
            matchedSubItem = subItem;
            maxLength = route.length;
          }
        }
      });
    });

    return { matchedItem, matchedSubItem };
  }

  return (
    <>
      <aside
        id="default-sidebar"
        className={`fixed top-0 left-0 z-40  transition-width duration-300 bg-[#0a1f44] overflow-hidden 
            ${
              isToggle
                ? "w-64 translateX(0) "
                : "w-0  translateX(-200%)  lg:w-16"
            }`}
        aria-label="Sidebar">
        <div className="flex flex-col h-[calc(100dvh-0px)]">
          {/* <div className=" px-3 py-4 h-full  overflow-y-auto overflow-x-hidden"> */}
          {/* <div className="absolute top-2 right-2 p-2 text-white block lg:hidden"></div> */}
          {isToggle ? (
            <div
              className={` bg-white px-3 py-4 items-center justify-center gap-4 pb-4 text-white h-[70px] md:h-[86px] transition-width duration-300  lg:flex `}>
              <a href="/">
                <div className=" flex items-center justify-center  ">
                  <img
                    id="websiteLogo"
                    src={websiteLogo}
                    className="max-w-[70%]"
                  />
                </div>
              </a>
            </div>
          ) : (
            <div
              className={`bg-white px-3 py-4 items-center justify-center gap-4 pb-4 text-white h-16 md:h-[93.5px] transition-width duration-300  lg:flex `}>
              <a href="/">
                <div className=" flex items-center justify-center  ">
                  <img
                    id="websiteLogo"
                    src={faviconLogo}
                    className="w-8 mx-auto"
                  />
                </div>
              </a>
            </div>
          )}
          <div className="flex flex-col h-[calc(100dvh-0px)] overflow-y-auto animated-scrollbar">
            <ul className="space-y-2 mt-3 mb-10 px-2">
              {navigationData.map((item) => {
                const hasSubNav = item?.subNav?.length > 0;
                const isSubActive = matchedItem?.label === item.label;
                const isOpen = openMenus[item.label];
                const shouldExpand = (isOpen || isSubActive) && isToggle;

                return (
                  <li key={item.label}>
                    <Button
                      onClick={() => toggleSubMenu(item)}
                      title={item.label}
                      bgColor="text-white hover:bg-[#113677]"
                      className={`flex items-center group
                  ${isToggle ? "!justify-between" : "!justify-center"}
                  p-2 rounded-lg w-full transition-all duration-300`}>
                      <div className="flex items-center">
                        <span
                          className={`w-4 h-4 ${
                            isToggle ? "mr-3" : "mx-auto"
                          }`}>
                          {item.icon}
                        </span>
                        {isToggle && <span>{item.label}</span>}
                      </div>

                      {item?.subscription && <FaLock size={10} />}

                      {hasSubNav &&
                        isToggle &&
                        (shouldExpand ? (
                          <IoChevronDown size={15} />
                        ) : (
                          <IoChevronForward size={15} />
                        ))}
                    </Button>

                    {/* SUB NAV */}
                    {hasSubNav && isToggle && (
                      <div
                        className={`overflow-hidden transition-all duration-300 ml-6 mt-2 space-y-1
                    ${
                      shouldExpand
                        ? "max-h-[500px] opacity-100"
                        : "max-h-0 opacity-0"
                    }
                  `}>
                        {item.subNav.map((subItem, i) => (
                          <Link href={subItem.route} key={i}>
                            {console.log("object", subItem)}
                            <div
                              onClick={() => {
                                if (window.innerWidth < 1024) {
                                  dispatch(setSideBarOpen(false));
                                }
                              }}
                              className={`flex items-center justify-between px-3 py-3 text-white text-sm hover:bg-[#113677] rounded-md
                          ${
                            matchedSubItem?.route === subItem.route
                              ? "bg-[#113677]"
                              : ""
                          }
                        `}>
                              {/* {subItem.label} */}
                              <span className="truncate whitespace-nowrap overflow-hidden text-ellipsis">
                                {subItem.label}
                              </span>
                              <span>{subItem.icon}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </aside>

      <div
        className={`transition-width duration-300 ${
          isToggle ? "lg:ml-64" : " ml-0 lg:ml-16 "
        }`}>
        <header
          className={`transition-width duration-300 bg-white border-l border-gray-200 shadow-md px-2 lg:px-8 py-3 md:py-4 fixed top-0 z-1000 w-full
    ${isToggle ? " lg:w-[calc(100%-16rem)]" : " lg:w-[calc(100%-4rem)]"}
            `}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-2 md:gap-4 flex-1 min-w-0  ">
              <button
                onClick={handleToggle}
                type="button"
                className="inline-flex items-center p-2 text-sm text-[#6D6D6D] rounded-lg border-white border-2 flex-shrink-0"
                aria-label={isToggle ? "Collapse sidebar" : "Expand sidebar"}>
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20">
                  <path
                    clipRule="evenodd"
                    fillRule="evenodd"
                    d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"
                  />
                </svg>
              </button>

              <div className="min-w-0">
                <p className="font-bold text-md md:text-xl text-gray-800">
                  {title}
                </p>

                <p className="text-[8px] md:text-xs text-gray-600 truncate whitespace-nowrap overflow-hidden text-ellipsis">
                  {description}
                </p>
              </div>
            </div>
            {/* <div className="relative w-full hidden lg:block sm:w-64 rounded-2xl bg-[#F9FAFB] focus:border-green-500">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <IoSearch color="#9CA3AF" />
              </div>
              <input
                type="text"
                className="block w-full  pl-10 pr-4 py-2 text-sm text-gray-700   rounded-md focus:none   focus:outline-none focus:ring-opacity-40"
                placeholder="Search anything..."
              />
            </div> */}

            {/* <button className="hidden lg:block items-center justify-center bg-gradient-to-r from-[#3B82F6]  to-(--color-primary) text-white px-5 py-3 rounded-2xl font-semibold">
              Try Pro Features
            </button> */}

            <div
              className="relative bg-[#F9FAFB] p-3 rounded-lg lg:block hidden"
              onClick={() => router.push("/dashboard/notifications")}>
              {/* <span className="absolute top-0 right-0 w-2 h-2 bg-red-500  rounded-full"></span> */}
              <IoNotifications
                className="bg-[#F9FAFB]"
                color="rgba(29,27,32)"
                size={20}
              />
            </div>

            <div className="flex items-center gap-4 flex-wrap justify-end">
              <UserDropdown />
            </div>
          </div>
        </header>

        <div className="p-4 pb-8 pt-22 md:pt-28 bg-[#F5F8FF]  ">{children}</div>
      </div>

      <footer
        className={`fixed bottom-0 z-10 bg-white w-full shadow-inner py-2 text-center text-sm text-gray-500 transition-width duration-300
      ${
        isToggle
          ? "lg:left-64 lg:w-[calc(100%-16rem)]"
          : "lg:left-16 lg:w-[calc(100%-4rem)]"
      }

  `}>
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 text-xs text-gray-500">
          <span>
            © {new Date().getFullYear()} Smart School ERP. All rights reserved.
          </span>
          <span>
            Powered by{" "}
            <a
              href="https://www.theshivgames.com/"
              target="_blank"
              className="text-blue-500 hover:underline">
              Shiv Games
            </a>
          </span>
          <span className="hidden sm:block">v1.0.0</span>
        </div>
      </footer>
    </>
  );
}
