"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useState, type ReactNode } from "react";
import { THEMES } from "@/lib/themes";
import { isPicture, type Shape } from "@/lib/shapes";
import { useStill } from "./use-still";
import { useTheme } from "./use-theme";

const DotsScene = dynamic(() => import("./dots-scene"), { ssr: false });

export const PORTRAIT: Shape = "/me/bust.webp";

class Boundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("The dot picture could not start, showing the photo instead.", error);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function DotPicture({ shape }: { shape: Shape }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const still = useStill();
  const theme = useTheme();
  const light = THEMES.find((t) => t.id === theme)!.light;
  return (
    <div className="dots-picture" data-scene={state}>
      {/* Only the portrait stands in while the dots load; if they never can, every picture has a photo. */}
      {(state === "failed" || shape === PORTRAIT) && (
        <Image src={isPicture(shape) ? shape : PORTRAIT} alt={shape === PORTRAIT ? "Mithun Halder" : ""} width={400} height={500} priority />
      )}
      <Boundary onFail={() => setState("failed")}>
        <DotsScene shape={shape} theme={theme} light={light} still={still} onReady={() => setState("ready")} />
      </Boundary>
    </div>
  );
}
