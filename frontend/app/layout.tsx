import type { Metadata } from "next";
import "./globals.css";
import { DisclaimerBanner } from "@/components/layout/DisclaimerBanner";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "AI COURTROOM — Three AI Minds. Two Sides. One Verdict.",
  description:
    "An elite multi-agent dispute resolution platform. Three independent AI models simulate an interactive digital courtroom with partisan advocates and neutral presiding adjudication.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-slate-100 flex flex-col antialiased selection:bg-amber-500/20 selection:text-amber-300">
        <DisclaimerBanner />
        <Navbar />
        <main className="flex-1 w-full flex flex-col">{children}</main>
        <Footer />
        <Toaster
          position="bottom-right"
          theme="dark"
          toastOptions={{
            style: {
              background: "#141720",
              border: "1px solid #232838",
              color: "#f1f5f9",
            },
          }}
        />
      </body>
    </html>
  );
}

