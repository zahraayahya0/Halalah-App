/**
 * HallaMascot – animated transparent mascot.
 *
 * Props
 * ─────
 * size     : Tailwind w/h classes for the container (default "w-32 h-32")
 * jumped   : increment to trigger the jump animation
 * className: extra classes on outermost wrapper
 *
 * Animations (CSS, see index.css)
 * ───────────────────────────────
 * Idle   → halla-active  (entrance wave-in + hands/device rock loop + blink pulse)
 * Jump   → halla-jump    (triggered by jumped prop change)
 *
 * Decoration crop
 * ───────────────
 * The source PNG is 1408×768 landscape. ~20 % of the image height at the top
 * contains floating decorations (crown / stars / coins) above the character's
 * head.  When displayed with object-contain in a square container the image
 * content occupies the middle ~55 % of the element height, so the decorations
 * sit at roughly rows 33–46 % of the element.
 * clipPath inset(33% 0 0 0) removes them cleanly.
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
      const t = setTimeout(() => setIsJumping(false), 600);
      return () => clearTimeout(t);
    }
  }, [jumped]);

  return (
    <div
      className={`relative inline-block select-none ${className}`}
      style={{ overflow: "visible" }}
    >
      {/* Soft glow halo */}
      <div className="absolute inset-0 rounded-full bg-secondary/30 blur-2xl scale-125 z-0 pointer-events-none" />

      {/*
        Scale wrapper – compensates for transparent padding in the PNG.
        The character fills ~55 % of the original image area.
        scale(1.9) + transformOrigin:"top center" pushes the character
        downward so it peeks naturally from the header edge.
      */}
      <div
        className="relative z-10"
        style={{ transform: "scale(1.9)", transformOrigin: "top center" }}
      >
        <img
          src={hallaImage}
          alt="هللة"
          className={[
            size,
            "object-contain",
            "drop-shadow-[0_10px_20px_rgba(0,0,0,0.25)]",
            isJumping ? "halla-jump" : "halla-active",
          ].join(" ")}
          draggable={false}
          style={{
            imageRendering: "auto",
            /* Crop the top ~33 % of the element to remove floating
               decorations (crown/stars) above the character's head */
            clipPath: "inset(33% 0 0 0)",
          }}
        />
      </div>
    </div>
  );
}
