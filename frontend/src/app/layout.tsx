import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "@/styles/globals.css";
import { Providers } from "./providers";

const onest = Onest({ variable: "--font-onest", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "botanical.", template: "%s · botanical." },
  description: "Your agent finds jobs that fit, fills in the forms and sends them.",
};
export const viewport: Viewport = { themeColor: "#050506" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={onest.variable}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
