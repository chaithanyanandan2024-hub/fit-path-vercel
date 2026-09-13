import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { AppProvider } from "@/lib/app-context";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FitPath — Personalized bulk & cut plans",
  description:
    "FitPath creates diet and workout guidance for bulking or cutting based on your details. General fitness guidance, not medical advice.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <AppProvider>
          <SiteShell>{children}</SiteShell>
        </AppProvider>
      </body>
    </html>
  );
}
