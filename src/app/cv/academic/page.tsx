import type { Metadata } from "next";
import { Cv } from "@/components/cv";

export const metadata: Metadata = { title: "Academic CV" };

export default function Page() {
  return <Cv kind="academic" />;
}
