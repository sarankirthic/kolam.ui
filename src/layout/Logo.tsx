import { Link } from "react-router";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5 rounded-md font-semibold tracking-tight", className)}>
      <svg
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        aria-hidden
      >
        <path d="M12 12C9 9 3.500 9 3.5 5.800A2.600 2.600 0 0 1 8.500 5C9.500 8 14.500 16 15.500 19A2.600 2.600 0 0 0 20.500 18.200C20.500 15 15 15 12 12ZM12 12C15 9 20.500 9 20.500 5.800A2.600 2.600 0 0 0 15.500 5C14.500 8 9.500 16 8.500 19A2.600 2.600 0 0 1 3.500 18.200C3.500 15 9 15 12 12Z" />
      </svg>
      Kolam UI
    </Link>
  );
}
