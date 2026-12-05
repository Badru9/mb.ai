/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence, TargetAndTransition } from "framer-motion";
import { cn } from "@/app/lib/utils";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  bio?: string;
}

export interface TeamCarouselProps {
  /** Array of team members */
  members: TeamMember[];
  /** Background color or gradient. Overrides the default 'bg-background' class. */
  background?: string;
  /** Maximum card width in pixels (cards shrink to fit narrow containers) */
  cardWidth?: number;
  /** Card height in pixels at the maximum card width */
  cardHeight?: number;
  /** Card border radius */
  cardRadius?: number;
  /** Enable/disable navigation arrows */
  showArrows?: boolean;
  /** Enable/disable dots indicator */
  showDots?: boolean;
  /** Enable/disable keyboard navigation (while the carousel has focus) */
  keyboardNavigation?: boolean;
  /** Enable/disable touch/swipe navigation */
  touchNavigation?: boolean;
  /** Animation duration in milliseconds */
  animationDuration?: number;
  /** Auto-play interval in milliseconds (0 to disable) */
  autoPlay?: number;
  /** Pause auto-play on hover */
  pauseOnHover?: boolean;
  /** Number of visible cards on each side */
  visibleCards?: number;
  /** Scale factor for side cards */
  sideCardScale?: number;
  /** Opacity for side cards */
  sideCardOpacity?: number;
  /** Apply grayscale filter to side cards */
  grayscaleEffect?: boolean;
  /** Custom className for container */
  className?: string;
  /** Custom className for cards */
  cardClassName?: string;
  /** Member info position */
  infoPosition?: "bottom" | "overlay" | "none";
  /** Info text color */
  infoTextColor?: string;
  /** Info background */
  infoBackground?: string;
  /** Accessible name for the carousel region */
  ariaLabel?: string;
  /** Callback when active member changes */
  onMemberChange?: (member: TeamMember, index: number) => void;
  /** Callback when the active (center) card is clicked */
  onCardClick?: (member: TeamMember, index: number) => void;
  /** Initial active index */
  initialIndex?: number;
}

/** Space kept free on each side of the active card on narrow screens. */
const SIDE_GUTTER = 24;
/** Scale applied to the active card. */
const ACTIVE_SCALE = 1.08;

export const TeamCarousel: React.FC<TeamCarouselProps> = ({
  members,
  background,
  cardWidth: maxCardWidth = 280,
  cardHeight: maxCardHeight = 380,
  cardRadius = 20,
  showArrows = true,
  showDots = true,
  keyboardNavigation = true,
  touchNavigation = true,
  animationDuration = 800,
  autoPlay = 0,
  pauseOnHover = true,
  visibleCards = 2,
  sideCardScale = 0.9,
  sideCardOpacity = 0.8,
  grayscaleEffect = true,
  className,
  cardClassName,
  infoPosition = "bottom",
  infoTextColor,
  infoBackground = "transparent",
  ariaLabel = "Carousel",
  onMemberChange,
  onCardClick,
  initialIndex = 0,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0); // 0: no movement, 1: next, -1: prev
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalMembers = members.length;

  // Shrink cards to fit the container so the active card never overflows small screens.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cardWidth =
    containerWidth === null
      ? maxCardWidth
      : Math.min(
          maxCardWidth,
          Math.floor((containerWidth - SIDE_GUTTER * 2) / ACTIVE_SCALE),
        );
  const cardHeight = Math.round((maxCardHeight * cardWidth) / maxCardWidth);

  const goTo = useCallback(
    (nextIndex: number, newDirection: number) => {
      if (totalMembers === 0) return;
      setDirection(newDirection);
      setCurrentIndex(nextIndex);
      onMemberChange?.(members[nextIndex], nextIndex);
    },
    [totalMembers, members, onMemberChange],
  );

  const paginate = useCallback(
    (newDirection: number) => {
      if (totalMembers === 0) return;
      goTo((currentIndex + newDirection + totalMembers) % totalMembers, newDirection);
    },
    [currentIndex, totalMembers, goTo],
  );

  const wrapIndex = (index: number) => {
    return (index + totalMembers) % totalMembers;
  };

  const calculatePosition = (index: number) => {
    const diff = wrapIndex(index - currentIndex);

    if (diff === 0) return "center";
    if (diff <= visibleCards) return `right-${diff}`;
    if (diff >= totalMembers - visibleCards)
      return `left-${totalMembers - diff}`;
    return "hidden";
  };

  const getVariantStyles = (position: string): TargetAndTransition => {
    const transition = {
      duration: animationDuration / 1000,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    };
    const sideFilter = grayscaleEffect ? "grayscale(100%)" : "grayscale(0%)";

    switch (position) {
      case "center":
        return {
          zIndex: 10,
          opacity: 1,
          scale: ACTIVE_SCALE,
          x: 0,
          filter: "grayscale(0%)",
          pointerEvents: "auto",
          transition,
        };
      case "right-1":
      case "left-1":
        return {
          zIndex: 5,
          opacity: sideCardOpacity,
          scale: sideCardScale,
          x: (position === "right-1" ? 1 : -1) * cardWidth * 0.75,
          filter: sideFilter,
          pointerEvents: "auto",
          transition,
        };
      case "right-2":
      case "left-2":
        return {
          zIndex: 1,
          opacity: sideCardOpacity * 0.7,
          scale: sideCardScale * 0.88,
          x: (position === "right-2" ? 1 : -1) * cardWidth * 1.5,
          filter: sideFilter,
          pointerEvents: "auto",
          transition,
        };
      default:
        return {
          zIndex: 0,
          opacity: 0,
          scale: 0.8,
          x:
            direction > 0
              ? cardWidth * (visibleCards + 1.2)
              : -cardWidth * (visibleCards + 1.2),
          pointerEvents: "none",
          filter: sideFilter,
          transition,
        };
    }
  };

  // Auto-play functionality
  useEffect(() => {
    if (autoPlay <= 0) return;

    let interval = setInterval(() => paginate(1), autoPlay);
    const container = containerRef.current;

    const handleMouseEnter = () => {
      if (pauseOnHover) clearInterval(interval);
    };
    const handleMouseLeave = () => {
      if (pauseOnHover) interval = setInterval(() => paginate(1), autoPlay);
    };

    container?.addEventListener("mouseenter", handleMouseEnter);
    container?.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      clearInterval(interval);
      container?.removeEventListener("mouseenter", handleMouseEnter);
      container?.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [autoPlay, paginate, pauseOnHover]);

  // Keyboard navigation — scoped to the carousel so it doesn't hijack keys page-wide.
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!keyboardNavigation) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      paginate(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      paginate(1);
    }
  };

  // Touch navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!touchNavigation) return;
    setTouchStart(e.targetTouches[0].clientX);
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchNavigation) return;
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchNavigation) return;

    const swipeThreshold = 50;
    const diff = touchStart - touchEnd;

    if (Math.abs(diff) > swipeThreshold) {
      paginate(diff > 0 ? 1 : -1);
    }
  };

  const arrowClassName =
    "bg-black/60 hover:bg-black/80 text-white size-11 rounded-full flex items-center justify-center transition-colors duration-300 shadow-lg";

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={keyboardNavigation ? 0 : undefined}
      onKeyDown={handleKeyDown}
      className={cn(
        "w-full py-4 md:py-8 flex flex-col items-center justify-center relative overflow-x-clip rounded-xl",
        className,
      )}
      style={{ background: background }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Carousel Container */}
      <div
        className="w-full relative z-10 mx-auto flex items-center justify-center"
        style={{
          height: cardHeight * ACTIVE_SCALE + 24,
          perspective: "1000px",
        }}
      >
        {/* Navigation Arrows (desktop/tablet — on phones they sit below the cards) */}
        {showArrows && (
          <>
            <motion.button
              type="button"
              onClick={() => paginate(-1)}
              className={cn(
                arrowClassName,
                "absolute left-6 top-1/2 -translate-y-1/2 z-20 hidden md:flex",
              )}
              whileTap={{ scale: 0.9 }}
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden />
            </motion.button>
            <motion.button
              type="button"
              onClick={() => paginate(1)}
              className={cn(
                arrowClassName,
                "absolute right-6 top-1/2 -translate-y-1/2 z-20 hidden md:flex",
              )}
              whileTap={{ scale: 0.9 }}
              aria-label="Next slide"
            >
              <ChevronRight className="w-6 h-6" aria-hidden />
            </motion.button>
          </>
        )}

        {/* Cards Track */}
        <div
          className="w-full h-full flex justify-center items-center relative"
          style={{ transformStyle: "preserve-3d" }}
        >
          <AnimatePresence initial={false} custom={direction}>
            {members.map((member, index) => {
              const position = calculatePosition(index);
              const isCurrent = index === currentIndex;

              if (position === "hidden" && !isCurrent) return null;

              return (
                <motion.button
                  type="button"
                  key={member.id}
                  // Only the active card is in the tab order; side cards are reachable via the arrows.
                  tabIndex={isCurrent ? 0 : -1}
                  aria-label={isCurrent ? `Open ${member.name}` : `Show ${member.name}`}
                  aria-hidden={isCurrent ? undefined : true}
                  className={cn(
                    "absolute bg-white overflow-hidden shadow-2xl cursor-pointer p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
                    cardClassName,
                  )}
                  style={{
                    width: cardWidth,
                    height: cardHeight,
                    borderRadius: cardRadius,
                    top: "50%",
                    left: "50%",
                    marginLeft: -cardWidth / 2,
                    marginTop: -cardHeight / 2,
                  }}
                  initial={getVariantStyles("hidden")}
                  animate={getVariantStyles(position)}
                  exit={getVariantStyles("hidden")}
                  onClick={() => {
                    if (isCurrent) {
                      onCardClick?.(member, index);
                      return;
                    }
                    // Clicking a side card brings it to the center instead of navigating away.
                    goTo(index, position.startsWith("right") ? 1 : -1);
                  }}
                >
                  <img
                    src={member.image}
                    alt=""
                    className="w-full h-full object-cover"
                    loading={isCurrent ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                  />

                  {/* Overlay Info */}
                  {infoPosition === "overlay" && (
                    <div
                      className="absolute bottom-0 left-0 right-0 p-4 text-center"
                      style={{
                        background:
                          infoBackground ||
                          "linear-gradient(transparent, rgba(0,0,0,0.8))",
                        color: infoTextColor,
                      }}
                    >
                      <span className="block text-lg font-bold">{member.name}</span>
                      <span className="block text-sm opacity-90">{member.role}</span>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Phone controls */}
      {showArrows && totalMembers > 1 && (
        <div className="mt-2 flex items-center gap-4 md:hidden">
          <motion.button
            type="button"
            onClick={() => paginate(-1)}
            className={arrowClassName}
            whileTap={{ scale: 0.9 }}
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden />
          </motion.button>
          <span className="min-w-12 text-center text-sm tabular-nums text-muted">
            {currentIndex + 1} / {totalMembers}
          </span>
          <motion.button
            type="button"
            onClick={() => paginate(1)}
            className={arrowClassName}
            whileTap={{ scale: 0.9 }}
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" aria-hidden />
          </motion.button>
        </div>
      )}

      {/* Member Info (Bottom) */}
      {infoPosition === "bottom" && members[currentIndex] && (
        <motion.div
          key={members[currentIndex].id + "-info"}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="text-center mt-6 z-10 px-5 text-foreground"
          aria-live="polite"
        >
          <h3
            className="text-balance text-2xl sm:text-3xl md:text-4xl font-bold mb-2 relative inline-block text-foreground"
            style={infoTextColor ? { color: infoTextColor } : undefined}
          >
            {members[currentIndex].name}
            <span
              className="absolute top-full left-0 w-full h-0.5 mt-1.5 bg-primary"
              style={infoTextColor ? { background: infoTextColor } : undefined}
            />
          </h3>
          <p
            className="text-base sm:text-lg md:text-xl font-medium opacity-90 uppercase tracking-wider mt-2 text-primary"
            style={infoTextColor ? { color: infoTextColor } : undefined}
          >
            {members[currentIndex].role}
          </p>
          {members[currentIndex].bio && (
            <p className="text-sm md:text-base mt-2 max-w-lg mx-auto opacity-75 text-muted-foreground">
              {members[currentIndex].bio}
            </p>
          )}
        </motion.div>
      )}

      {/* Dots Indicator */}
      {showDots && (
        <div className="flex justify-center gap-1 mt-6 z-10">
          {members.map((_, index) => (
            <button
              type="button"
              key={index}
              onClick={() => {
                if (index !== currentIndex) {
                  goTo(index, index > currentIndex ? 1 : -1);
                }
              }}
              className="size-11 flex items-center justify-center"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentIndex ? "true" : undefined}
            >
              <span
                className={cn(
                  "w-3 h-3 rounded-full transition-all duration-300",
                  index === currentIndex
                    ? "scale-125 bg-primary"
                    : "bg-muted-foreground/40",
                )}
                style={
                  infoTextColor
                    ? {
                        background:
                          index === currentIndex
                            ? infoTextColor
                            : `${infoTextColor}40`,
                      }
                    : undefined
                }
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeamCarousel;
