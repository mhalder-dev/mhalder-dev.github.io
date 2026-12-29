import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { DEFAULT_THEME, themeScript } from "@/lib/themes";
import "./globals.css";

const face = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

const description = "I make software, study machine learning and have taught computer science. I live in Dhaka.";

export const metadata: Metadata = {
  metadataBase: new URL("https://mhalder-dev.github.io"),
  title: { default: "Mithun Halder", template: "%s, Mithun Halder" },
  description,
  openGraph: { title: "Mithun Halder", description, type: "website", url: "/" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning className={face.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
