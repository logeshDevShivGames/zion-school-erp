"use client";

import { get, post } from "@/lib/apiClient";
import {
  setDepartment,
  setDesignation,
  setFaviconLogo,
  setIsLoader,
  setSections,
  setStandards,
  setTransportDriverMode,
  setTransportId,
  setTransportMode,
  setWaterLimitId,
  setWebsiteLogo,
  setSchoolInfo,
} from "@/redux/slice";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export const SiteDetails = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const dispatch = useDispatch();

  const token = useSelector((state) => state.common?.token);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await post("/api/setting/website-config-read");
        const siteData = res?.result[0];
        setSettings(siteData);

        // ✅ Update document.title
        if (siteData?.Title) {
          document.title = siteData.Title;
        }

        // ✅ Update meta description
        if (siteData?.Description) {
          let descriptionMeta = document.querySelector(
            'meta[name="description"]'
          );
          if (!descriptionMeta) {
            descriptionMeta = document.createElement("meta");
            descriptionMeta.name = "description";
            document.head.appendChild(descriptionMeta);
          }
          descriptionMeta.content = siteData.Description;
        }
        if (siteData?.logo_url) {
          dispatch(setWebsiteLogo(siteData?.logo_url));
          dispatch(setFaviconLogo(siteData?.favicon_url));
        }

        // ✅ Update favicon
        if (siteData?.favicon_url) {
          let link = document.querySelector("link[rel~='icon']");
          if (!link) {
            link = document.createElement("link");
            link.rel = "icon";
            document.head.appendChild(link);
          }
          link.href = siteData.favicon_url;
        }
      } catch (err) {
        console.error("Failed to fetch app settings", err);
      }
    };

    fetchSettings();
  }, []);

  useEffect(() => {
    console.log("token", token);

    if (token) {
      console.log("token 111", token);

      getStudentStandard();
      getTransportModeId();
      getTransportDriverModeId();
      getStudentSection();
      getTransport();
      getWaterLimit();
      getDesignation();
      getDepartment();
      getSchoolInfo();
    }
  }, [token]);

  async function getDepartment() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/academic/read-department");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        dispatch(setDepartment(result));
      } else {
        throw new Error("Department response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  async function getDesignation() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/academic/read-designation");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        dispatch(setDesignation(result));
      } else {
        throw new Error("Designation response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  async function getStudentStandard() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/academic/read-standard");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        dispatch(setStandards(result));
      } else {
        throw new Error("Standard response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }
  async function getTransportModeId() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/transport/read-all-transport-type");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        console.log(result);
        dispatch(setTransportMode(result));
      } else {
        throw new Error("Transport Mode Id response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }
  async function getTransportDriverModeId() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/transport/read-all-transport-mode");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        console.log(result);
        dispatch(setTransportDriverMode(result));
      } else {
        throw new Error("Transport Driver Mode ID response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  async function getStudentSection() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("api/academic/read-section");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // console.log(result);
        dispatch(setSections(result));
        // setSections(result);
      } else {
        throw new Error("Section response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }
  async function getTransport() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("api/transport/read-all-transport");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        const ids = result.map((item) => item.transport_id);

        dispatch(setTransportId(ids));
      } else {
        throw new Error("Transport response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching transport:", err);
    }
  }
  async function getWaterLimit() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/watertank/read-all-water-limit");
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result;
        // setTransport(result);
        const ids = result.map((item) => item.water_limit_id);

        dispatch(setWaterLimitId(ids));
      } else {
        throw new Error("WaterLimit response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching water:", err);
    }
  }

  async function getSchoolInfo() {
    dispatch(setIsLoader(true));
    try {
      const response = await post("/api/setting/school-info-read");
      // console.log("response", response);
      dispatch(setIsLoader(false));

      if (response.status) {
        const result = response.result[0];
        dispatch(setSchoolInfo(result));
      } else {
        throw new Error("teachers response invalid");
      }
    } catch (err) {
      dispatch(setIsLoader(false));

      console.error("Error fetching teachers:", err);
    }
  }

  return <>{children}</>;
};
