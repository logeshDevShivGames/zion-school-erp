import NavLayout from "@/components/NavLayout/NavLayout";

export default function RootLayout({ children }) {
  return (
      <NavLayout>{children}</NavLayout>
  );
}
