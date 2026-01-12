"use client";

import { ReduxProvider } from "@/redux/provider";
import ProtectedRoute from "@/components/ProtectedRoute";
import TabGuard from "@/components/TabGuard";
import ToastProvider from "./ToastProvider";
import Loader from "./Loader";
import AuthProvider from "@/auth/AuthProvider";
import { SiteDetails } from "./SiteDetails";

export default function ClientLayout({ children }) {
  return (
    <ReduxProvider>
      <AuthProvider>
        <ProtectedRoute>
          {/* <TabGuard> */}
          <SiteDetails />
          {children}
          <Loader />
          <ToastProvider />
          {/* </TabGuard> */}
        </ProtectedRoute>
      </AuthProvider>
    </ReduxProvider>
  );
}
