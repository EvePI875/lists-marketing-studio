import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from '@vercel/analytics/next';
import "./globals.css";

export const metadata: Metadata = {
  title: "Listing Marketing Studio",
  description: "Create listing copy, posting schedules, and social graphics for real estate marketing."
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
