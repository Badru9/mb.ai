"use client";

import { buttonVariants, cn } from "@heroui/react";
import { DownloadSimpleIcon, ListIcon, XIcon } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { label: "Projects", id: "projects" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
];

const CV_PATH = "/CV-Moh_Badrujaman.pdf";

export default function NavbarComponent() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";

  const closeMenu = () => setIsOpen(false);

  // Close the mobile menu on Escape or a click outside the header.
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setIsOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);

  // Highlight the section currently in view (home page only).
  useEffect(() => {
    if (!isHome) return;

    const sections = NAV_LINKS.map((link) =>
      document.getElementById(link.id),
    ).filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            setActiveId(id);
          } else {
            // Clear the highlight when scrolling back above the sections (e.g. to the hero).
            setActiveId((prev) => (prev === id ? null : prev));
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isHome]);

  const linkHref = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const currentId = isHome ? activeId : null;

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-20 sm:px-10">
        <a
          href={isHome ? "#main-content" : "/"}
          className="text-xl font-bold tracking-tight"
        >
          badru.dev
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = currentId === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={linkHref(link.id)}
                    aria-current={isActive ? "location" : undefined}
                    className={cn(
                      "relative inline-flex h-11 items-center px-3 text-sm transition-colors hover:text-foreground",
                      isActive ? "text-foreground" : "text-muted",
                    )}
                  >
                    {link.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-3 bottom-2 h-0.5 rounded-full bg-accent transition-transform duration-300",
                        isActive ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={CV_PATH}
            download
            className={buttonVariants({ variant: "outline", size: "md" })}
          >
            <DownloadSimpleIcon size={18} aria-hidden />
            <span>
              <span className="sr-only sm:not-sr-only">Download </span>CV
            </span>
          </a>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex size-11 items-center justify-center rounded-full transition-colors hover:bg-default md:hidden"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen ? <XIcon size={24} /> : <ListIcon size={24} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="border-t border-border/60 bg-background px-5 py-3 md:hidden"
        >
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={linkHref(link.id)}
                  onClick={closeMenu}
                  aria-current={currentId === link.id ? "location" : undefined}
                  className={cn(
                    "flex h-12 items-center rounded-md px-3 transition-colors hover:bg-default",
                    currentId === link.id && "font-semibold text-accent",
                  )}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
