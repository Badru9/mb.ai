"use client";

import Lenis from "lenis";
import { useReducedMotion } from "motion/react";
import { useEffect, useSyncExternalStore } from "react";
import About from "./About";
import Contact from "./Contact";
import Hero from "./Hero";
import Projects from "./Projects";
import SmoothCursor from "./lightswind/smooth-cursor";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeFinePointer(onChange: () => void) {
  const mql = window.matchMedia(FINE_POINTER_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** True only for mouse/trackpad users, so touch devices keep their native behaviour. */
function useHasFinePointer() {
  return useSyncExternalStore(
    subscribeFinePointer,
    () => window.matchMedia(FINE_POINTER_QUERY).matches,
    () => false,
  );
}

export default function HomeContent() {
  const hasFinePointer = useHasFinePointer();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
    });

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <main
      id="main-content"
      className="flex min-h-screen w-full flex-col items-center justify-center"
    >
      <Hero />
      <Projects />
      <About />
      <Contact />
      {hasFinePointer && !prefersReducedMotion && (
        <SmoothCursor
          size={16}
          rotateOnMove={true}
          scaleOnClick={true}
          glowEffect={true}
        />
      )}
    </main>
  );
}
