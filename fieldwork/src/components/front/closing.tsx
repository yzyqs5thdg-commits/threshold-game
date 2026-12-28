"use client";

import { Lens } from "./lens";

const LAYERS = [{ lie: ["Fieldwork"], truth: ["*Look closer."] }] as const;

export function Closing() {
  return <Lens items={LAYERS} index={0} flood={false} roomY={0.9} centerY={0.5} smallY={0.5} className="relative h-[46vw] max-h-[640px] min-h-[230px]" label="Fieldwork. Look closer." />;
}
