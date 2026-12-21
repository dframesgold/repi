"use client";
import { useEffect } from "react";
import { mountLanding } from "./ui";

export function LandingEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".repiLanding");
    if (!root) return;
    const controller = new AbortController();
    const { signal } = controller;
    const state = {};
    mountLanding(root, state, signal);
    root.classList.add("fallback");
    import("./scene")
      .then(({ setup }) => {
        if (!signal.aborted) setup(root, state, signal);
      })
      .catch(() => root.classList.add("fallback"));
    return () => controller.abort();
  }, []);
  return null;
}
