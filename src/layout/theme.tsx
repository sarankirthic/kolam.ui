import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { TbMoon, TbSun } from "react-icons/tb";
import { IconButton } from "@/components/icon-button";
import { Swap } from "@/lib/kolam/motion";

type Theme = "dark" | "light";
const ThemeContext = createContext<{ theme: Theme; setTheme: (theme: Theme) => void }>({
  theme: "dark",
  setTheme: () => {},
});
export const useTheme = () => useContext(ThemeContext);

/** Remembers the theme. index.html applies it before the first paint, so the page never flashes. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* storage is blocked */
    }
  }, [theme]);
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <IconButton
      sound="notification"
      label={dark ? "Use light theme" : "Use dark theme"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      <Swap id={dark}>{dark ? <TbSun /> : <TbMoon />}</Swap>
    </IconButton>
  );
}
