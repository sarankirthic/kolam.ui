"use client";
import { type DialogProps, ModalFrame } from "@/components/ui/kolam/dialog";

export function Sheet({ side = "right", ...props }: DialogProps & { side?: "left" | "right" }) {
  return <ModalFrame {...props} side={side} />;
}
