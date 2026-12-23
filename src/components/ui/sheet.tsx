"use client";
import { type DialogProps, ModalFrame } from "@/components/ui/dialog";

export function Sheet({ side = "right", ...props }: DialogProps & { side?: "left" | "right" }) {
  return <ModalFrame {...props} side={side} />;
}
