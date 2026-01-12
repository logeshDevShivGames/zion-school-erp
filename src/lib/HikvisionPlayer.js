"use client";
import { useEffect } from "react";

export default function HikvisionPlayer() {
  useEffect(() => {
    const load = (src) =>
      new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.onload = res;
        s.onerror = () => rej(new Error(`Failed to load ${src}`));
        document.head.appendChild(s);
      });

    (async () => {
      try {
        await load("/hikvision/codebase/jsVideoPlugin-1.0.0.min.js");
        console.log("JSVideoPlugin loaded", window.JSVideoPlugin);

        if (!window.JSVideoPlugin) {
          throw new Error(
            "JSVideoPlugin not available. Check plugin install/server."
          );
        }

        await load("/hikvision/codebase/webVideoCtrl.js");

        if (!window.JSVideoPlugin || !window.WebVideoCtrl) {
          throw new Error("Hikvision WebSDK not available on window");
        }

        window.WebVideoCtrl.I_InitPlugin(800, 600, {
          iWndowType: 1,
          cbSelWnd: () => {},
        });
        window.WebVideoCtrl.I_InsertOBJECTPlugin("hikvision-container");
        window.WebVideoCtrl.I_Login(
          "192.168.0.125",
          1,
          80,
          "admin",
          "Shiv@2025",
          {
            success: () => {
              console.log("success");
              window.WebVideoCtrl.I_StartRealPlay("192.168.0.125", {
                iStreamType: 1,
              });
            },
            error: (err) => console.error("Login failed:", err),
          }
        );
      } catch (e) {
        console.error(e);
      }
    })();

    return () => {
      try {
        window.WebVideoCtrl?.I_DestroyPlugin();
      } catch {}
    };
  }, []);

  return (
    <div
      id="hikvision-container"
      style={{ width: 800, height: 600, background: "#000" }}
    />
  );
}
