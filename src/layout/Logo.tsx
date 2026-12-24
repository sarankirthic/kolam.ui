import { Link } from "react-router";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5 rounded-md font-semibold tracking-tight", className)}>
      <img src="/logo.svg" alt="" className="size-6 rounded-md" aria-hidden />
      Kolam UI
    </Link>
  );
}
