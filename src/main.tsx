import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";
import { SidebarProvider } from "./layout/sidebar";
import { SoundProvider } from "./layout/sound-setting";
import { ThemeProvider } from "./layout/theme";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <SidebarProvider>
          <SoundProvider>
            <App />
          </SoundProvider>
        </SidebarProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
