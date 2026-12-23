/// <reference types="vite/client" />

declare module "*.css?raw" {
  const text: string;
  export default text;
}
