"use client";

import { useEffect } from "react";
import { TreePine } from "lucide-react";

import { useHydratedState } from "@/hooks/use-hydrated-state";
import {
  CHRISTMAS_STORAGE_KEY,
  applyChristmasTheme,
  persistChristmasTheme,
  readChristmasEnabled,
} from "@/lib/christmas";
import { cn } from "@/lib/utils";

export function ChristmasToggle({ className }: { className?: string }) {
  const [enabled, setEnabled] = useHydratedState<boolean | null>(
    readChristmasEnabled,
    null,
  );

  useEffect(() => {
    if (enabled === null) return;
    applyChristmasTheme(enabled);
  }, [enabled]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== CHRISTMAS_STORAGE_KEY) return;
      setEnabled(event.newValue === "on");
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [setEnabled]);

  function toggle() {
    const next = enabled !== true;
    setEnabled(next);
    applyChristmasTheme(next);
    persistChristmasTheme(next);
  }

  const on = enabled === true;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label="Christmas theme"
      title={on ? "Christmas theme on" : "Christmas theme"}
      className={cn(
        "christmas-toggle relative inline-flex h-10 items-center justify-center rounded-xl px-2.5 text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:h-9 sm:px-3",
        className,
      )}
    >
      <TreePine className="size-5 sm:size-4" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
