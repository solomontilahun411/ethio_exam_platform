
import type { Metadata } from "next";
import "./globals.css";

import Navbar from "../src/components/Navbar";
import Footer from "../src/components/Footer";

export const metadata: Metadata = {
  title: "Ethiopian Exam Platform",
  description:
    "Prepare for Ethiopian Grade 6, Grade 8, and Grade 12 national examinations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />

        {children}

        <Footer />
      </body>
    </html>
  );
}
