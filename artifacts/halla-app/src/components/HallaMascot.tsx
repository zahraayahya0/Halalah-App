/**
 * HallaMascot – animated transparent mascot.
 *
 * The source PNG is 1408×768 landscape with the character centred.
 * We clip to a square by rendering the image larger than the container
 * (overflow:hidden + object-cover) so the character fills the frame.
 *
 * Props
 * ─────
 * size     : Tailwind w/h classes for the VISIBLE square (default "w-24 h-24")
 * jumped   : increment to trigger the jump animation
 * className: extra classes on outermost wrapper
 */
import { useEffect, useRef, useState } from "react";
import hallaImage from "@assets/halla_new.png";

interface HallaMascotProps {
  size?: string;
  jumped?: number;
  className?: string;
}

export function HallaMascot({
  size = "w-24 h-24",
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
      className={`relative inline-block select-none flex-shrink-0 ${size} ${className}`}
      style={{ overflow: "hidden", borderRadius: "50%" }}
    >
      {/* Glow halo behind */}
      <div className="absolute inset-0 bg-secondary/20 blur-xl scale-110 z-0 pointer-events-none" />

      {/*
        The image is landscape (1408×768). object-cover on a square container
        crops the long sides equally and centres on the character.
        We also slightly scale up (110%) to trim transparent edge padding.
      */}
      <img
        src={hallaImage}
        alt="هللة"
        className={[
          "w-full h-full",
          "object-cover object-center",
          "drop-shadow-[0_8px_16px_rgba(0,0,0,0.2)]",
          "relative z-10",
          "scale-[1.15]",
          isJumping ? "halla-jump" : "halla-active",
        ].join(" ")}
        draggable={false}
        style={{ transformOrigin: "center center" }}
      />
    </div>
  );
}
