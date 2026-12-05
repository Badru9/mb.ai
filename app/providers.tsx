"use client";

import { ToastProvider } from "@heroui/react";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import NavbarComponent from "./components/Navbar";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light">
      {/* Honour the OS "reduce motion" setting for every motion/react animation. */}
      <MotionConfig reducedMotion="user">
        <NavbarComponent />
        {children}
        <ToastProvider placement="bottom" />
      </MotionConfig>
    </ThemeProvider>
  );
}
