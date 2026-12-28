"use client";

import { Lens } from "@/components/front/lens";

const LAYERS = [{ lie: ["What it", "*says."], truth: ["What is", "*true."] }] as const;

export function SignInStage() {
  return <Lens items={LAYERS} index={0} flood={false} roomY={0.8} centerY={0.5} smallY={0.5} className="h-[38svh] lg:sticky lg:top-0 lg:h-svh" label="What it says. What is true." />;
}
