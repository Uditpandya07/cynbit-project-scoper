import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Project scoper | Cynbit Technologies (prototype)",
  description: "Describe your project and get a draft scope, timeline, and stack you can send to Cynbit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Browser extensions can modify the document element before React hydrates.
  // Limit suppression to this boundary; application markup remains checked normally.
  return (<html lang="en" suppressHydrationWarning><body>{children}</body></html>);
}
