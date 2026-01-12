import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import NavLayout from "@/components/NavLayout/NavLayout";
import ClientLayout from "@/components/ClientLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "",
  description: "",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        style={{ height: "100vh", backgroundColor: "#F5F8FF" }}>
        <ClientLayout>
          {/* <NavLayout/> */}
          {children}
        </ClientLayout>
      </body>
    </html>
  );
}
