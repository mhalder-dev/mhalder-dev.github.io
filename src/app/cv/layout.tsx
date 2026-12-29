import { Barlow, Source_Serif_4 } from "next/font/google";
import "./cv.css";

const serif = Source_Serif_4({ variable: "--font-cv-academic", subsets: ["latin"], style: ["normal", "italic"] });
const sans = Barlow({ variable: "--font-cv-industry", subsets: ["latin"], weight: ["400", "600", "700"] });

export default function CvLayout({ children }: LayoutProps<"/cv">) {
  return <div className={`${serif.variable} ${sans.variable}`}>{children}</div>;
}
