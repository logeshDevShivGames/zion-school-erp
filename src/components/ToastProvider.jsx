"use client";

import { Toaster, toast, ToastBar } from "react-hot-toast";

const ToastProvider = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          fontSize: "1rem",
          padding: "1rem 1.5rem",
          minWidth: "18.75rem",
          borderRadius: "0.5rem",
          background: "#2563EB",
          color: "#FFFFFF",
          boxShadow: "0 8px 20px rgba(0, 0, 0, 0.15)",
          cursor: "pointer",
        },
        success: {
          style: {
            background: "rgba(34,187,51)",
          },
        },
        error: {
          style: {
            background: "#EF4444",
          },
        },
      }}
    >
      {(t) => (
        <ToastBar toast={t}>
          {({ icon, message }) => (
            <div
              onClick={() => toast.dismiss(t.id)}
              style={{ width: "100%", height: "100%" }}
              className="w-full h-full flex items-center gap-2"
            >
              {icon}
              <div>{message}</div>
            </div>
          )}
        </ToastBar>
      )}
    </Toaster>
  );
};

export default ToastProvider;
