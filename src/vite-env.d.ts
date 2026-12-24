/// <reference types="vite/client" />

declare module "*.css?raw" {
  const text: string;
  export default text;
}

/* Made by scripts/playground.mjs. */
declare module "virtual:playground-demos" {
  const demos: Record<string, string>;
  export default demos;
}
declare module "virtual:site-icons" {
  export * from "react-icons/tb";
}
declare module "virtual:all-icons" {
  export * from "react-icons/tb";
}
declare module "@tailwindcss/browser";
