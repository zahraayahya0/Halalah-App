/**
 * HallaMascot – animated transparent-background mascot.
 *
 * Props
 * ─────
 * size        : CSS width/height class for the container (default "w-32 h-32")
 * showBubble  : passed from parent – NOT used internally (bubble handled in page)
 * jumped      : increment this to trigger the jump animation
 * className   : extra classes on the outermost wrapper
 */
import { useEffect, useRef, useState } from "react";
import hallaImage from "@assets/halla_transparent.png";

interface HallaMascotProps {
  size?: string;
  jumped?: number;
  className?: string;
}

export function HallaMascot({
  size = "w-32 h-32",
  jumped = 0,
  className = "",
}: HallaMascotProps) {
  const prevJumped = useRef(jumped);
  const [isJumping, setIsJumping] = useState(false);

  useEffect(() => {
    if (jumped !== prevJumped.current) {
      prevJumped.current = jumped;
      setIsJumping(true);
      const t = setTimeout(() => setIsJumping(false), 550);
      return () => clearTimeout(t);
    }
  }, [jumped]);

  return (
    <div className={`relative inline-block select-none ${className}`} style={{ overflow: "visible" }}>
      {/* Soft glow halo */}
      <div className="absolute inset-0 rounded-full bg-secondary/30 blur-2xl scale-125 z-0 pointer-events-none" />

      {/*
        Scale wrapper: compensates for transparent padding in the PNG.
        The character fills ~55% of the original image → scale(1.85) brings it
        to ~100% of the container size.
      */}
      <div
        className="relative z-10"
        style={{ transform: "scale(1.45)", transformOrigin: "top center" }}
      >
        <img
          src={hallaImage}
          alt="هللة"
          className={[
            size,
            "object-contain",
            "drop-shadow-[0_10px_20px_rgba(0,0,0,0.25)]",
            isJumping ? "halla-jump" : "halla-blink",
          ].join(" ")}
          draggable={false}
          style={{ imageRendering: "auto" }}
        />
      </div>
    </div>
  );
}
