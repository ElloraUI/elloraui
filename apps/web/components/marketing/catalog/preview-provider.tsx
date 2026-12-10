"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const PREVIEW_QUERY =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function subscribeToPreviewQuery(onChange: () => void) {
  const media = window.matchMedia(PREVIEW_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getPreviewSnapshot() {
  return window.matchMedia(PREVIEW_QUERY).matches;
}

function getPreviewServerSnapshot() {
  return false;
}

interface PreviewContextValue {
  activeSlug: string | null;
  canPreview: boolean;
  activate: (slug: string) => void;
  deactivate: (slug: string) => void;
}

const PreviewContext = createContext<PreviewContextValue | null>(null);

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const canPreview = useSyncExternalStore(
    subscribeToPreviewQuery,
    getPreviewSnapshot,
    getPreviewServerSnapshot,
  );

  useEffect(() => {
    function clearWhenHidden() {
      if (document.hidden) setActiveSlug(null);
    }

    document.addEventListener("visibilitychange", clearWhenHidden);
    return () =>
      document.removeEventListener("visibilitychange", clearWhenHidden);
  }, []);

  const activate = useCallback(
    (slug: string) => {
      if (canPreview) setActiveSlug(slug);
    },
    [canPreview],
  );

  const deactivate = useCallback((slug: string) => {
    setActiveSlug((current) => (current === slug ? null : current));
  }, []);

  const value = useMemo(
    () => ({ activeSlug, canPreview, activate, deactivate }),
    [activeSlug, canPreview, activate, deactivate],
  );

  return (
    <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>
  );
}

export function usePreview(): PreviewContextValue {
  const context = useContext(PreviewContext);
  if (!context) {
    throw new Error("usePreview must be used inside <PreviewProvider>.");
  }
  return context;
}
