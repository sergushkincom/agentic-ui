"use client";

import { Segmented } from "@/components/site/segmented";
import { useState, useSyncExternalStore, type ReactNode } from "react";

export type PreviewWidth = "desktop" | "mobile";
export type PreviewScheme = "light" | "dark";

/** Width and theme for one preview. Choosing a theme never writes the document or storage. */
export type PreviewViewport = {
  width: PreviewWidth;
  setWidth: (width: PreviewWidth) => void;
  scheme: PreviewScheme | null;
  chooseScheme: (scheme: PreviewScheme) => void;
};

const mobileLabel = (
  <span className="inline-flex items-baseline gap-1">
    Mobile
    <span className="font-[family-name:var(--mono)] text-[11px] tabular-nums">
      375<span className="sr-only"> pixels</span>
    </span>
  </span>
);

function readDocumentScheme(): PreviewScheme {
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "light" || explicit === "dark") return explicit;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function serverScheme(): null {
  return null;
}

function subscribeDocumentScheme(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    media.removeEventListener("change", onChange);
    observer.disconnect();
  };
}

/**
 * Desktop until the person picks otherwise. The scheme follows the site until they pick
 * light or dark for this preview, and that pick stays here.
 */
export function usePreviewViewport(): PreviewViewport {
  const [width, setWidth] = useState<PreviewWidth>("desktop");
  const [override, setOverride] = useState<PreviewScheme | null>(null);
  const documentScheme = useSyncExternalStore(subscribeDocumentScheme, readDocumentScheme, serverScheme);

  return {
    width,
    setWidth,
    scheme: override ?? documentScheme,
    chooseScheme: setOverride,
  };
}

export function PreviewSwitches({ viewport, spread = false }: { viewport: PreviewViewport; spread?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${spread ? "w-full justify-between" : ""}`}>
      <Segmented
        label="Preview width"
        value={viewport.width}
        onChange={viewport.setWidth}
        options={[
          { value: "desktop", label: "Desktop" },
          { value: "mobile", label: mobileLabel },
        ]}
      />
      <Segmented
        label="Preview theme"
        value={viewport.scheme}
        onChange={viewport.chooseScheme}
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
      />
    </div>
  );
}

/** The column that narrows and takes the preview theme. The page around it does not. */
export function PreviewCanvas({
  viewport,
  variant = "inline",
  children,
}: {
  viewport: PreviewViewport;
  variant?: "inline" | "stage";
  children: ReactNode;
}) {
  return (
    <div
      data-preview-width={viewport.width}
      data-theme={viewport.scheme ?? undefined}
      className={`preview-canvas bg-[var(--bg)] text-[var(--fg)] ${variant === "stage" ? "preview-stage-canvas self-start" : ""}`}
    >
      {children}
    </div>
  );
}
