import type { Metadata } from "next";
import { Deck } from "@/components/deck";

export const metadata: Metadata = { title: "Research talk" };

export default function Page() {
  return <Deck />;
}
