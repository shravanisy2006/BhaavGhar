"use client";

import { useCallback, useEffect, useState } from "react";

export const STEPS = ["welcome", "details", "result", "costs"] as const;
export type Step = (typeof STEPS)[number];
const isStep = (s: string): s is Step => (STEPS as readonly string[]).includes(s);

/** The current step, kept in the URL hash so the phone's back button moves back a step. */
export function useHashStep(): [Step, (s: Step) => void] {
  const [step, setStep] = useState<Step>("welcome");
  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      setStep(isStep(h) ? h : "welcome");
      window.scrollTo({ top: 0 });
    };
    const id = window.setTimeout(read, 0);
    window.addEventListener("hashchange", read);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("hashchange", read);
    };
  }, []);
  const go = useCallback((s: Step) => {
    window.location.hash = s === "welcome" ? "" : s;
  }, []);
  return [step, go];
}
