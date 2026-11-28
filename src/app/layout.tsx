import type { Metadata } from "next";

import "./globals.css";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Sentinel | Graph Intelligence SIEM",
  description:
    "A research showcase for GNN-enhanced security monitoring and incident correlation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#080b11] text-white antialiased">
        <Sidebar />

        <div className="ml-64 min-h-screen">
          <Header />

          <main className="p-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}