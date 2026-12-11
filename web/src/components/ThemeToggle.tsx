import { Switch } from "radix-ui";
import { useEffect, useState } from "react";

export type Theme = "light" | "dark";
export const THEME_KEY = "theme";

function currentTheme(): Theme {
  return document.documentElement.dataset["theme"] === "dark" ? "dark" : "light";
}

/** Light/dark switch; the choice is stored locally and applied before paint by the layout. */
export default function ThemeToggle({ label }: { label: string }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setTheme(currentTheme());
  }, []);

  function onChange(dark: boolean) {
    const next: Theme = dark ? "dark" : "light";
    document.documentElement.dataset["theme"] = next;
    localStorage.setItem(THEME_KEY, next);
    setTheme(next);
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span>{label}</span>
      <Switch.Root
        checked={theme === "dark"}
        onCheckedChange={onChange}
        data-testid="theme-toggle"
        className="relative h-6 w-11 rounded-full bg-slate-300 outline-offset-2 data-[state=checked]:bg-accent"
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
      </Switch.Root>
    </label>
  );
}
