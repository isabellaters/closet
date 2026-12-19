import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import { ClerkProvider } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Closet",
  description: "Digital wardrobe and outfit planner",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
    <html lang="en">
      <body>
        <div className="mx-auto min-h-screen max-w-5xl">
          {children}
          <Navigation />
        </div>
      </body>
    </html>
    </ClerkProvider>
  );
}
