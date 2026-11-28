import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Statut Worklogs",
  description: "Jira worklog analytics",
  icons: {
    icon: "/statut.jpg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
