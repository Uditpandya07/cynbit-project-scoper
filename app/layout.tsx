import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Project scoper | Cynbit Technologies (prototype)",
  description: "Describe your project and get a draft scope, timeline, and stack you can send to Cynbit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
